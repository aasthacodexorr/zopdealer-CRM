<?php

namespace Tenant\app\Libraries\Inventory;

/**
 * InventoryListFilter The filters of the Filter Inventory popup that need more than a "column = value" check:
 * price, dates, photos, purchase, leads, deals...
 *
 * Only for the dealer's own inventory list (GET /api/business/inventory). They must not be used by the public
 * website API, because they can tell who was paid, who has leads and so on.
 *
 * The popup sends zm_<key>[] (ranges: zm_<key>_min / zm_<key>_max, dates: zm_<key>_from / zm_<key>_to);
 * the keys and values are the ones of public/src/components/Inventory/inventoryFilterGroups.js.
 * Two options of one filter mean "any of them", two different filters mean "both".
 *
 * Every rule is a SQL condition on the inventory table. Other tables are read with IN (SELECT inventory_id ...),
 * not once per vehicle, as they have no index on inventory_id / stock_no.
 */
class InventoryListFilter
{
    /** Deals with one of these statuses are finished */
    private const CLOSED_DEAL_STATUSES = "'Delivered', 'Cancelled', 'Lost'";

    private $db;
    private $data;
    private $days_in_stock;

    /**
     * @param array  $data          Request data ($_GET).
     * @param string $days_in_stock SQL that gives the days in stock of a vehicle (see ComputesDaysInStock).
     */
    public function __construct(array $data, string $days_in_stock = 'inventory.days_in_stock')
    {
        $this->db            = db_connect();
        $this->data          = $data;
        $this->days_in_stock = $days_in_stock;
    }

    /**
     * conditions SQL conditions of all the filters that were sent. A vehicle has to match every one of them.
     *
     * @return string[]
     */
    public function conditions(): array
    {
        $conditions = array_merge(
            $this->vehicle(),
            $this->pricing(),
            $this->readiness(),
            $this->ownership(),
            $this->marketing(),
            $this->leads()
        );

        return array_values(array_filter($conditions));
    }

    // ---------------- Inventory tab ----------------

    private function vehicle(): array
    {
        $year = (int) gmdate('Y');

        return [
            $this->range('vehicle_age', "GREATEST({$year} - CAST(inventory.year AS SIGNED), 0)", 'inventory.year > 0'),
            $this->range('odometer', "CAST(REPLACE(inventory.odometer, ',', '') AS UNSIGNED)", "COALESCE(inventory.odometer, '') <> ''"),
            $this->range('dis', $this->days_in_stock),
            $this->dates('stock_date', 'inventory.stock_date'),
            $this->hasPurchase($this->dates('purchase_date', 'purchase_date')),
        ];
    }

    // ---------------- Pricing tab ----------------

    private function pricing(): array
    {
        return [
            $this->amount('price', 'inventory.price'),
            $this->amount('special_price', 'inventory.special_price', 'inventory.special_price_on = 1'),
            $this->anyOf('price_status', [
                'has_special_price' => 'inventory.special_price_on = 1 AND inventory.special_price > 0',
            ]),
            $this->anyOf('missing_price', [
                'retail_price'   => 'COALESCE(inventory.price, 0) = 0',
                'purchase_price' => $this->hasPurchase('price > 0', false),
            ]),
        ];
    }

    // ---------------- Readiness tab ----------------

    private function readiness(): array
    {
        // Same rule as the "Frontline" step of the vehicle page
        $frontline = "COALESCE(inventory.status, '') = 'Instock' AND COALESCE(inventory.visibility, 0) = 1";

        return [
            $this->anyOf('frontline_ready', [
                '1' => $frontline,
                '0' => "NOT ({$frontline})",
            ]),
            $this->anyOf('readiness_missing', [
                'photos'      => $this->missingPhotos(),
                'description' => $this->missingDescription(),
                'carfax'      => 'NOT (' . $this->hasFile(['history', 'carfax']) . ')',
                'inspection'  => 'NOT (' . $this->hasInspection() . ')',
                'disclosures' => $this->has('inventory_disclosures', "COALESCE(answer, '') NOT IN ('', 'N/A', 'Not Applicable', 'No')"),
            ]),
        ];
    }

    // ---------------- Ownership tab ----------------

    private function ownership(): array
    {
        $sources = array_map(function ($source) {
            $like = "LIKE '%" . $this->db->escapeLikeString($source) . "%' ESCAPE '!'";
            return "(company_name {$like} OR CONCAT_WS(' ', first_name, last_name) {$like})";
        }, $this->values('purchase_source'));

        return [
            $this->anyOf('payment_status', [
                'paid'   => $this->hasPurchase('has_been_paid_for = 1'),
                'unpaid' => $this->hasPurchase('has_been_paid_for = 1', false),
            ]),
            $this->anyOf('ownership_status', [
                'received' => $this->hasPurchase('has_title_been_received = 1'),
                'missing'  => $this->hasPurchase('has_title_been_received = 1', false),
            ]),
            $this->anyOf('title_status', [
                'transferred' => $this->hasPurchase('has_title_been_transferred = 1'),
                'pending'     => $this->hasPurchase('has_title_been_transferred = 1', false),
            ]),
            $this->anyOf('purchase_info', [
                'purchase_price'   => $this->hasPurchase('price > 0', false),
                'purchase_date'    => $this->hasPurchase("purchase_date > '1900-01-01'", false),
                // The invoice is an attachment of the purchase record
                'purchase_invoice' => $this->hasPurchase("id IN (SELECT CAST(entity_id AS UNSIGNED) FROM attachments"
                    . " WHERE module = 'INVENTORY' AND sub_module = 'PURCHASE' AND deleted_at IS NULL)", false),
            ]),
            $sources ? $this->hasPurchase('(' . implode(' OR ', $sources) . ')') : null,
        ];
    }

    // ---------------- Marketing tab ----------------

    private function marketing(): array
    {
        // syndication holds the slugs as JSON: ["facebook","kijiji"]
        $channels = array_map(function ($slug) {
            return "inventory.syndication LIKE '%\"" . $this->db->escapeLikeString($slug) . "\"%' ESCAPE '!'";
        }, $this->values('syndication'));

        $days = $this->number('days_since_update');

        return [
            $channels ? implode(' OR ', $channels) : null,
            $this->anyOf('listing_completeness', [
                'photos'        => $this->missingPhotos(),
                'description'   => $this->missingDescription(),
                // No price, or the price is hidden on the website
                'website_price' => 'COALESCE(inventory.price, 0) = 0 OR inventory.hide_price = 1',
            ]),
            $days === null ? null : "inventory.updated_at <= '{$this->daysAgo($days)}'",
        ];
    }

    // ---------------- Leads tab ----------------

    private function leads(): array
    {
        $min   = $this->number('lead_count_min');
        $max   = $this->number('lead_count_max');
        $count = [];
        if ($min !== null && $min > 0) {
            $count[] = $this->leadCount("COUNT(*) >= {$min}");
        }
        if ($max !== null) {
            // Vehicles without leads are included
            $count[] = 'NOT (' . $this->leadCount("COUNT(*) > {$max}") . ')';
        }

        $lead_date = $this->dates('lead_date', 'DATE(created_at)');
        $last_lead = $this->number('last_lead');
        $no_lead   = $this->number('days_since_last_lead');

        return [
            $count ? implode(' AND ', $count) : null,
            $this->anyOf('lead_activity', [
                'none'    => 'NOT (' . $this->leadCount('COUNT(*) > 0') . ')',
                'low'     => $this->leadCount('COUNT(*) BETWEEN 1 AND 3'),
                'average' => $this->leadCount('COUNT(*) BETWEEN 4 AND 9'),
                'high'    => $this->leadCount('COUNT(*) >= 10'),
            ]),
            $lead_date ? "inventory.inventory_id IN (SELECT inventory_id FROM ({$this->leadsSql()}) leads WHERE {$lead_date})" : null,
            $last_lead === null ? null : $this->leadCount("MAX(created_at) >= '{$this->daysAgo($last_lead)}'"),
            $no_lead === null ? null : $this->leadCount("MAX(created_at) <= '{$this->daysAgo($no_lead)}'"),
            $this->anyOf('deal_activity', [
                'appointments' => $this->hasAppointment(),
                'test_drive'   => $this->hasTestDrive(),
                'active_deal'  => $this->hasDeal('deals.status NOT IN (' . self::CLOSED_DEAL_STATUSES . ')'),
                'deposit'      => $this->hasDeal("deals.status NOT IN ('Cancelled', 'Lost') AND deals.id IN"
                    . ' (SELECT deal_id FROM deal_payments WHERE is_downpayment_or_deposit = 1 AND amount > 0 AND deleted_at IS NULL)'),
            ]),
        ];
    }

    // ---------------- Rules used above ----------------

    private function missingPhotos(): string
    {
        return $this->has('inventory_image', "active = 1 AND COALESCE(image_url, '') <> ''", false);
    }

    private function missingDescription(): string
    {
        // The editor saves an empty text as empty tags
        return "TRIM(REPLACE(REPLACE(REPLACE(REPLACE(COALESCE(inventory.vehicle_description, ''), '<p>', ''), '</p>', ''), '<br>', ''), '&nbsp;', '')) = ''";
    }

    /** An attachment whose name (header) has one of the words */
    private function hasFile(array $words): string
    {
        $names = array_map(function ($word) {
            return "header LIKE '%{$word}%'";
        }, $words);

        return $this->has('inventory_file', '(' . implode(' OR ', $names) . ") AND COALESCE(file_url, '') <> ''");
    }

    /** Inspection report attached, or an internal / web / DVI inspection done */
    private function hasInspection(): string
    {
        return implode(' OR ', [
            $this->hasFile(['inspection', 'repair']),
            $this->has('inventory_internal_inspection', "COALESCE(answer, '') NOT IN ('', 'N/A', 'Not Applicable')"),
            $this->has('inventory_vehicle_inspection', "COALESCE(detail, '') <> ''"),
            "inventory.stock_no IN (SELECT stock_no FROM digital_vehicle_inspections WHERE deleted_at IS NULL AND stock_no <> '')",
        ]);
    }

    /** Deals are linked to a vehicle by its stock number */
    private function hasDeal(string $condition): string
    {
        return 'inventory.stock_no IN (SELECT deal_vehicles.stock_no FROM deal_inventory_pivot_table deal_vehicles'
            . ' JOIN deals ON deals.id = deal_vehicles.deal_id'
            . " WHERE deals.deleted_at IS NULL AND deal_vehicles.deleted_at IS NULL AND deal_vehicles.stock_no <> '' AND {$condition})";
    }

    /** Appointments made on the vehicle, on one of its leads or on one of its deals */
    private function hasAppointment(): string
    {
        $of = function (string $module): string {
            return "(SELECT CAST(module_id AS UNSIGNED) FROM activities WHERE module = '{$module}'"
                . " AND activity_type = 'Appointment' AND deleted_at IS NULL)";
        };

        return implode(' OR ', [
            'inventory.inventory_id IN ' . $of('Inventory'),
            "inventory.inventory_id IN (SELECT inventory_id FROM ({$this->leadsSql()}) leads WHERE lead_id IN {$of('Lead')})",
            $this->hasDeal('deals.id IN ' . $of('Deal')),
        ]);
    }

    private function hasTestDrive(): string
    {
        // Newer table: a dealer database without it has no test drives
        if (!$this->db->tableExists('test_drives')) {
            return '1 = 0';
        }

        // test_drives.inventory_id holds the stock number (see TestDriveModel), in another collation
        return 'inventory.stock_no IN (SELECT inventory_id COLLATE utf8mb4_general_ci FROM test_drives'
            . " WHERE deleted_at IS NULL AND inventory_id <> '' AND status <> 'cancelled')";
    }

    /**
     * leadsSql One row per lead with the vehicle it belongs to: by stock number (as on the vehicle page),
     * by inventory id when the lead has no stock number.
     */
    private function leadsSql(): string
    {
        return 'SELECT vehicles.inventory_id, lead_responses.id AS lead_id, lead_responses.created_at FROM lead_responses'
            . ' JOIN inventory vehicles ON vehicles.stock_no = lead_responses.stock_no'
            . " WHERE lead_responses.deleted_at IS NULL AND lead_responses.stock_no <> ''"
            . ' UNION ALL SELECT inventory_id, id AS lead_id, created_at FROM lead_responses'
            . " WHERE deleted_at IS NULL AND COALESCE(stock_no, '') = '' AND inventory_id > 0";
    }

    private function leadCount(string $having): string
    {
        return "inventory.inventory_id IN (SELECT inventory_id FROM ({$this->leadsSql()}) leads GROUP BY inventory_id HAVING {$having})";
    }

    private function hasPurchase(?string $condition, bool $has = true): ?string
    {
        return $condition === null ? null : $this->has('inventory_purchase', $condition, $has);
    }

    /** The vehicle has (or has not) a row in the table that matches the condition */
    private function has(string $table, string $condition, bool $has = true): string
    {
        return 'inventory.inventory_id ' . ($has ? 'IN' : 'NOT IN')
            . " (SELECT inventory_id FROM {$table} WHERE inventory_id IS NOT NULL AND deleted_at IS NULL AND {$condition})";
    }

    // ---------------- Reading the request ----------------

    /**
     * anyOf One filter with fixed options: the condition of every chosen option, joined with OR.
     *
     * @param  string $key
     * @param  array  $options value sent by the popup => SQL
     */
    private function anyOf(string $key, array $options): ?string
    {
        $chosen = array_intersect_key($options, array_flip($this->values($key)));

        return $chosen ? '(' . implode(') OR (', $chosen) . ')' : null;
    }

    /** Min / Max of a number; $only_when leaves out the vehicles without a value */
    private function range(string $key, string $sql, ?string $only_when = null): ?string
    {
        $min   = $this->number($key . '_min');
        $max   = $this->number($key . '_max');
        $rules = [];
        if ($min !== null) {
            $rules[] = "{$sql} >= {$min}";
        }
        if ($max !== null) {
            $rules[] = "{$sql} <= {$max}";
        }
        if ($rules && $only_when !== null) {
            array_unshift($rules, $only_when);
        }

        return $rules ? implode(' AND ', $rules) : null;
    }

    /** Min / Max of a price. "Up to 10,000" leaves out the vehicles without a price, unless Min is 0 */
    private function amount(string $key, string $column, ?string $only_when = null): ?string
    {
        $rule = $this->range($key, $column, $only_when);

        return $rule !== null && $this->number($key . '_min') === null ? "{$column} > 0 AND {$rule}" : $rule;
    }

    /** From / To of a date column */
    private function dates(string $key, string $column): ?string
    {
        $from  = $this->date($key . '_from');
        $to    = $this->date($key . '_to');
        $rules = [];
        if ($from !== null) {
            $rules[] = "{$column} >= '{$from}'";
        }
        if ($to !== null) {
            $rules[] = "{$column} > '1900-01-01' AND {$column} <= '{$to}'";
        }

        return $rules ? implode(' AND ', $rules) : null;
    }

    /** @return string[] */
    private function values(string $key): array
    {
        $values = $this->data['zm_' . $key] ?? [];
        $values = array_filter(is_array($values) ? $values : [$values], 'is_scalar');

        return array_values(array_filter(array_map(function ($value) {
            return trim((string) $value);
        }, $values), 'strlen'));
    }

    /** @return int|float|null */
    private function number(string $key)
    {
        $value = $this->values($key)[0] ?? null;

        return is_numeric($value) ? $value + 0 : null;
    }

    private function date(string $key): ?string
    {
        $value = $this->values($key)[0] ?? '';

        return preg_match('/^\d{4}-\d{2}-\d{2}$/', $value) ? $value : null;
    }

    private function daysAgo($days): string
    {
        return gmdate('Y-m-d H:i:s', time() - (int) $days * 86400);
    }
}

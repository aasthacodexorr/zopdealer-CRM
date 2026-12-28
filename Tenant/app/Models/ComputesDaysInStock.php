<?php

namespace Tenant\app\Models;

/**
 * ComputesDaysInStock Works out "days in stock" (DIS) from the stock date when a vehicle is read.
 *
 * The inventory.days_in_stock column is only refreshed by the UpdateInventoryDISQueue cron, so it goes stale
 * (new vehicles stay at 0) wherever that cron does not run. The rule here is the same as the cron's:
 * Instock vehicles count from stock_date to today (UTC), all others keep the value stored in the column.
 */
trait ComputesDaysInStock
{
    /**
     * computedColumn SQL to use in place of a column for sorting and filtering (see AdvanceRepository).
     *
     * @param  string $column
     * @return string|null null when the column is a normal one
     */
    public function computedColumn($column): ?string
    {
        if ($column !== 'days_in_stock') {
            return null;
        }

        return "(CASE WHEN inventory.status = 'INSTOCK'"
            . " THEN COALESCE(GREATEST(DATEDIFF('" . gmdate('Y-m-d') . "', inventory.stock_date), 0), inventory.days_in_stock)"
            . " ELSE inventory.days_in_stock END)";
    }

    /**
     * fillDaysInStock afterFind callback: puts the computed value on the row(s) that were read.
     */
    protected function fillDaysInStock(array $event_data): array
    {
        if (empty($event_data['data'])) {
            return $event_data;
        }

        // find($id) gives one row, findAll()/find([ids]) give a list
        if (is_array($event_data['data']) && array_key_exists(0, $event_data['data'])) {
            foreach ($event_data['data'] as $index => $row) {
                $event_data['data'][$index] = $this->withDaysInStock($row);
            }
        } else {
            $event_data['data'] = $this->withDaysInStock($event_data['data']);
        }

        return $event_data;
    }

    private function withDaysInStock($row)
    {
        $is_array = is_array($row);
        $value = function ($key) use ($row, $is_array) {
            return $is_array ? ($row[$key] ?? null) : ($row->{$key} ?? null);
        };

        // Rows without the column (custom selects) are left alone
        if ((!$is_array && !is_object($row)) || $value('days_in_stock') === null) {
            return $row;
        }

        $stock_date = substr((string) $value('stock_date'), 0, 10);
        if (strcasecmp((string) $value('status'), 'INSTOCK') !== 0 || (int) $stock_date === 0 || strtotime($stock_date . ' UTC') === false) {
            return $row;
        }

        $days = (string) max(0, (int) floor((strtotime(gmdate('Y-m-d') . ' UTC') - strtotime($stock_date . ' UTC')) / 86400));

        if ($is_array) {
            $row['days_in_stock'] = $days;
        } else {
            $row->days_in_stock = $days;
        }

        return $row;
    }
}

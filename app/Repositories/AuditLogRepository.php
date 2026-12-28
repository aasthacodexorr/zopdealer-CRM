<?php

namespace App\Repositories;

use CodeIgniter\Database\BaseConnection;

/**
 * AuditLogRepository Reads the change history (audit logs) of the current dealer.
 * Read only. Every change is stored in the shared "audit_outbox" table (see CRUDWithAdvanceRepository).
 */
class AuditLogRepository
{
    private const LIMIT = 25;

    /**
     * findByMainEntity Newest changes first, for one entity (e.g. a vehicle) and its sub records.
     *
     * @param  string $module Module of the entity e.g. inventory.
     * @param  string $id Id of the main entity.
     * @param  int    $page
     * @param  bool   $include_sub_records false: only changes on the entity itself (no purchase / expense records).
     * @return array
     */
    public function findByMainEntity(string $module, string $id, int $page = 1, bool $include_sub_records = true): array
    {
        $page   = max(1, $page);
        $offset = ($page - 1) * self::LIMIT;

        $builder = $this->sharedConnection()->table('audit_outbox')
            // Only the dealer of this request (same id as AuditFilter)
            ->where('database_uid', md5(db_connect()->getDatabase()))
            ->like('payload', $this->pair('module', $module));

        if ($include_sub_records) {
            $builder->groupStart()
                ->like('payload', $this->pair('main_entity_id', $id))
                // Older records have no main_entity_id
                ->orGroupStart()
                ->like('payload', $this->pair('entity_type', $module))
                ->like('payload', $this->pair('entity_id', $id))
                ->groupEnd()
                ->groupEnd();
        } else {
            $builder->like('payload', $this->pair('entity_type', $module))
                ->like('payload', $this->pair('entity_id', $id));
        }

        $total = $builder->countAllResults(false);
        $rows  = $builder->select('id, payload')->orderBy('id', 'DESC')->get(self::LIMIT, $offset)->getResultArray();

        $data = [];
        foreach ($rows as $row) {
            $log = json_decode($row['payload'], true);
            if (is_array($log)) {
                $data[] = $this->format($row['id'], $log, $id);
            }
        }

        return [
            'success' => true,
            'count'   => count($data),
            'data'    => $data,
            'pager'   => [
                'limit'   => self::LIMIT,
                'prev'    => $page > 1 ? $page - 1 : null,
                'next'    => $offset + self::LIMIT < $total ? $page + 1 : null,
                'offset'  => $offset,
                'current' => $page,
                'total'   => $total,
            ],
        ];
    }

    /**
     * format Fields sent to the browser (ip address, user agent and request ids stay on the server).
     */
    private function format($row_id, array $log, string $main_entity_id): array
    {
        return [
            '_id'            => (string) $row_id,
            'user_uid'       => $log['user_uid'] ?? '',
            'user_email'     => $log['user_email'] ?? '',
            'actor_type'     => $log['actor_type'] ?? '',
            'source'         => $log['source'] ?? '',
            'module'         => $log['module'] ?? '',
            'sub_module'     => $log['sub_module'] ?? '',
            'entity_type'    => $log['entity_type'] ?? '',
            'main_entity_id' => $main_entity_id,
            'entity_id'      => $log['entity_id'] ?? '',
            'action'         => $log['action'] ?? '',
            'changes'        => (object) ($log['changes'] ?? []),
            'changed_fields' => $log['changed_fields'] ?? [],
            'change_types'   => $log['change_types'] ?? [],
            'created_at'     => $log['created_at'] ?? '',
        ];
    }

    /** One "key":"value" pair as it is written in the stored JSON */
    private function pair(string $key, string $value): string
    {
        return json_encode($key) . ':' . json_encode($value);
    }

    /**
     * sharedConnection The dealer's request is switched to the dealer's own database (Config\Database);
     * audit_outbox is in the shared one.
     */
    private function sharedConnection(): BaseConnection
    {
        $params = config('Database')->default;
        $params['database'] = getenv('database.default.database')
            ?: get_class_vars(\Config\Database::class)['default']['database'];

        return \Config\Database::connect($params, false);
    }
}

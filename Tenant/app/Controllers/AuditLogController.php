<?php

namespace Tenant\app\Controllers;

use App\Controllers\BaseController;
use App\Repositories\AuditLogRepository;

/**
 * AuditLogController Change history shown in the Timeline tab.
 */
class AuditLogController extends BaseController
{
    /**
     * inventory Changes of a vehicle, newest first. ?page=1
     *
     * @param  int $id Id of inventory.
     * @return void
     */
    public function inventory($id)
    {
        service('authPolicy')->check('Inventory-read');

        $response = (new AuditLogRepository())->findByMainEntity(
            'inventory',
            (string) $id,
            (int) $this->request->getGet('page'),
            // Purchase and expense records: same roles as the Purchase and Expenses tabs
            (bool) service('authPolicy')->hasElevatedRoles()
        );

        $this->response->setContentType('application/json')->setJSON($response)->send();
    }
}

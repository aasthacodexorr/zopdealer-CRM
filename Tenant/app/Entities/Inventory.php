<?php namespace Tenant\App\Entities;
use Carbon\Carbon;

use CodeIgniter\Entity;

class Inventory extends Entity
{

    public function setStockDate(string $dateString)
    {   if(!empty(trim($dateString)) && !is_null($dateString) && $dateString != 'null'){
        $this->attributes['stock_date'] = Carbon::createFromIsoFormat('MM/DD/YYYY', $dateString, 'UTC');
        }
        return $this;
    }

    /**
     * setInServiceDate Used to work out the manufacturer warranty expiry. Sent as MM/DD/YYYY; empty clears it.
     */
    public function setInServiceDate($dateString)
    {
        $dateString = trim((string) $dateString);
        $this->attributes['in_service_date'] = ($dateString === '' || $dateString === 'null')
            ? null
            : Carbon::createFromIsoFormat('MM/DD/YYYY', $dateString, 'UTC')->format('Y-m-d');
        return $this;
    }

    public function setSpecialPriceDate($dateString)
    {
        if(!empty(trim($dateString)) && !is_null($dateString) && $dateString != 'null' ){
        $this->attributes['special_price_date'] = Carbon::parse($dateString, 'UTC');
        }
        return $this;
    }
}

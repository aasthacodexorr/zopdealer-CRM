<?php

namespace Tenant\app\Libraries\PdfFiller;

use mikehaertl\pdftk\Pdf;

abstract class PDFFillerAbstract implements PDFFillerInterface
{
    protected $template_name;

    protected $pdf_driver;

    protected $company_as_name = false;

    protected $data = [];

    /**
     * The deal page divides the disclosures by a space and a new line. The box on the paperwork is only
     * a few lines high, so there they follow each other in one paragraph. Other new lines are kept.
     */
    protected function joinDisclosures(): void
    {
        if (!empty($this->data['deal_disclosure_comment'])) {
            $this->data['deal_disclosure_comment'] = preg_replace('/ \r?\n/', ' ', $this->data['deal_disclosure_comment']);
        }
    }

    public function output(): void
    {
        $this->joinDisclosures();
        $this->pdf_driver->fillForm($this->data)->needAppearances()
            ->send();
    }

    public function save(String $template_name): void
    {
        $this->joinDisclosures();
        $this->pdf_driver->fillForm($this->data)->needAppearances()
            ->saveAs($template_name);
    }

    public function getData(): array
    {
        $this->joinDisclosures();

        return $this->data;
    }
}

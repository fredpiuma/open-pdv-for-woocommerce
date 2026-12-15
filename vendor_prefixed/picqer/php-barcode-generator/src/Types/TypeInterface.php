<?php

namespace OpenPDV\Vendor\Picqer\Barcode\Types;

use OpenPDV\Vendor\Picqer\Barcode\Barcode;
interface TypeInterface
{
    public function getBarcodeData(string $code) : Barcode;
}

'use client';

import React, { useRef } from 'react';
import type { InvoiceFormValues } from './invoice-form';
import { InventoLogo } from '../icons';
import { Button } from '../ui/button';
import { Printer } from 'lucide-react';
import { useReactToPrint } from 'react-to-print';

interface InvoicePreviewProps {
  data: InvoiceFormValues;
}

export const InvoicePreview = ({ data }: InvoicePreviewProps) => {
  const componentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    documentTitle: `Factura-${data.clientName.replace(/\s/g, '_')}`,
  });
  
  const subtotal = data.items.reduce((acc, item) => acc + (item.amount || 0), 0);
  const igv = subtotal * 0.18; // Assuming 18% tax
  const total = subtotal + igv;

  return (
    <div>
        <div ref={componentRef} className="p-8 bg-white text-black font-sans text-sm print-area">
            <div className="flex justify-between items-start pb-4 border-b-2 border-gray-200">
                <div className="w-1/2">
                    <InventoLogo className="h-16 w-auto text-gray-800" />
                    <h1 className="text-3xl font-bold text-gray-800 mt-2">IN_VENTO</h1>
                    <p className="text-gray-500">Av. Principal 123, Miraflores, Lima, Perú</p>
                    <p className="text-gray-500">RUC: 20123456789</p>
                </div>
                <div className="text-right">
                    <h2 className="text-2xl font-bold uppercase text-gray-700">Factura</h2>
                    <p className="text-gray-500">Nº: 2024-00123</p>
                    <p className="text-gray-500">Fecha: {new Date().toLocaleDateString('es-PE')}</p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4 my-8">
                <div>
                    <h3 className="font-semibold text-gray-600 mb-1">FACTURAR A:</h3>
                    <p className="font-bold">{data.clientName}</p>
                    <p>{data.clientEmail}</p>
                    {data.clientRuc && <p>RUC: {data.clientRuc}</p>}
                </div>
            </div>

            <div className="mb-8">
                <h3 className="font-semibold text-gray-600 mb-2">PROYECTO:</h3>
                <p>{data.projectDescription}</p>
            </div>
            
            <table className="w-full text-left mb-8">
                <thead>
                    <tr className="bg-gray-100 text-gray-600 uppercase text-xs">
                        <th className="p-3">Descripción</th>
                        <th className="p-3 text-right">Monto</th>
                    </tr>
                </thead>
                <tbody>
                    {data.items.map((item, index) => (
                        <tr key={index} className="border-b border-gray-100">
                            <td className="p-3">{item.description}</td>
                            <td className="p-3 text-right">S/ {(item.amount || 0).toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="flex justify-end">
                <div className="w-1/3">
                    <div className="flex justify-between text-gray-700">
                        <span>Subtotal</span>
                        <span>S/ {subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-700">
                        <span>IGV (18%)</span>
                        <span>S/ {igv.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg mt-2 pt-2 border-t-2 border-gray-200">
                        <span>Total</span>
                        <span>S/ {total.toFixed(2)}</span>
                    </div>
                </div>
            </div>

            <div className="mt-16 text-center text-gray-500 text-xs">
                <p>Gracias por su negocio.</p>
                <p>Si tiene alguna pregunta sobre esta factura, por favor contáctenos.</p>
            </div>
        </div>

        <div className="mt-6 flex justify-end">
            <Button onClick={handlePrint}>
                <Printer className="mr-2" />
                Imprimir Factura
            </Button>
        </div>
    </div>
  );
};

// We need to add this to a new CSS rule to avoid printing buttons
const printStyles = `
@media print {
  body {
    background-color: #fff;
  }
  .print-area {
    margin: 0;
    padding: 0;
    width: 100%;
  }
  .no-print {
    display: none;
  }
}
`;

if (typeof window !== 'undefined') {
  const styleSheet = document.createElement("style");
  styleSheet.type = "text/css";
  styleSheet.innerText = printStyles;
  document.head.appendChild(styleSheet);
}

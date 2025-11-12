import type { User, Quotation, Contract, UserRole } from './types';

export const mockUsers: User[] = [
  { id: 'user-admin-1', name: 'Usuario Admin', email: 'admin@invento.com', role: 'admin', designations: ['tienda', 'taller'], location: 'Oficina Central' },
  { id: 'user-shop-1', name: 'Tienda Principal', email: 'shop@invento.com', role: 'shop', designations: ['tienda'], location: 'New York' },
  { id: 'user-workshop-1', name: 'Taller Central', email: 'workshop@invento.com', role: 'workshop', designations: ['taller'], location: 'New York' },
  { id: 'user-shop-2', name: 'Ana Gómez (Tienda)', email: 'ana.gomez@invento.com', role: 'shop', designations: ['tienda'], location: 'Los Angeles' },
  { id: 'user-workshop-2', name: 'Carlos Diaz (Taller)', email: 'carlos.diaz@invento.com', role: 'workshop', designations: ['taller'], location: 'Los Angeles' },
];

export const mockQuotations: Quotation[] = [
  {
    id: 'quote-001',
    client: { name: 'John Doe', email: 'john.d@example.com', phone: '555-1234' },
    projectDescription: 'Carcasa de teléfono impresa en 3D personalizada con logo.',
    materials: [{ item: 'Filamento PLA', cost: 15 }, { item: 'Filamento TPU', cost: 5 }],
    totalPrice: 50,
    status: 'approved',
    creationDate: new Date('2024-05-10'),
    deliveryDate: new Date('2024-05-20'),
    files: ['blueprint'],
  },
  {
    id: 'quote-002',
    client: { name: 'Jane Smith', email: 'jane.s@example.com', phone: '555-5678' },
    projectDescription: 'Soporte de acrílico cortado con láser para una laptop.',
    materials: [{ item: 'Lámina de Acrílico', cost: 25 }],
    totalPrice: 75,
    status: 'pending',
    creationDate: new Date('2024-05-12'),
    deliveryDate: new Date('2024-05-25'),
    files: [],
  },
    {
    id: 'quote-003',
    client: { name: 'Peter Jones', email: 'peter.j@example.com', phone: '555-8765' },
    projectDescription: 'Modelo arquitectónico para un nuevo edificio.',
    materials: [{ item: 'Filamento ABS', cost: 150 }, { item: 'Material de Soporte', cost: 30 }],
    totalPrice: 450,
    status: 'rejected',
    creationDate: new Date('2024-05-15'),
    deliveryDate: new Date('2024-06-10'),
    files: ['3d-model'],
  },
];

export const mockContracts: Contract[] = [
  {
    id: 'contract-001',
    quotationId: 'quote-001',
    client: { name: 'John Doe', email: 'john.d@example.com', phone: '555-1234' },
    projectDescription: 'Carcasa de teléfono impresa en 3D personalizada con logo.',
    totalAmount: 50,
    advanceAmount: 25,
    deliveryDate: new Date('2024-05-20'),
    status: 'in_process',
    shopLocation: 'Tienda Principal',
    assignedWorkshopId: 'user-workshop-1',
    files: ['blueprint'],
    progressPhotos: ['progress-shot'],
    usedMaterials: ['Filamento PLA - 200g'],
    procedures: ['Impresión 3D a 0.2mm de altura de capa.'],
  },
   {
    id: 'contract-002',
    quotationId: 'quote-004',
    client: { name: 'Emily White', email: 'emily.w@example.com', phone: '555-4321' },
    projectDescription: 'Set de 10 posavasos de madera grabados a medida.',
    totalAmount: 120,
    advanceAmount: 60,
    deliveryDate: new Date('2024-06-05'),
    status: 'in_process',
    shopLocation: 'Tienda Principal',
    assignedWorkshopId: 'user-workshop-1',
    files: [],
    progressPhotos: [],
    usedMaterials: [],
    procedures: [],
  },
   {
    id: 'contract-003',
    quotationId: 'quote-005',
    client: { name: 'Michael Brown', email: 'michael.b@example.com', phone: '555-9876' },
    projectDescription: 'Reparación de una pieza de plástico rota.',
    totalAmount: 40,
    advanceAmount: 20,
    deliveryDate: new Date('2024-05-18'),
    status: 'completed',
    shopLocation: 'Tienda Principal',
    assignedWorkshopId: 'user-workshop-1',
    files: [],
    progressPhotos: [],
    usedMaterials: ['Pegamento para ABS', 'Filamento de ABS para parchear'],
    procedures: ['Pegado de piezas rotas.', 'Reforzado con parche impreso en 3D.'],
  },
];

export function getContractsForWorkshop(workshopId: string): Contract[] {
    return mockContracts.filter(c => c.assignedWorkshopId === workshopId);
}

export function findContractById(contractId: string): Contract | undefined {
    return mockContracts.find(c => c.id === contractId);
}

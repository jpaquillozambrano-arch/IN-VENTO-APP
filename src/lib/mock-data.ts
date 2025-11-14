import type { User, Quotation, Contract, UserRole } from './types';

export const mockUsers: User[] = [
  { id: 'user-admin-1', name: 'Usuario Admin', email: 'admin@invento.com', role: 'admin', designations: ['tienda', 'taller'], password: 'password123' },
  { id: 'user-shop-1', name: 'Usuario Tienda', email: 'tienda@invento.com', role: 'shop', designations: ['tienda'], password: 'password123' },
  { id: 'user-workshop-1', name: 'Usuario Taller 1', email: 'taller1@invento.com', role: 'workshop', designations: ['taller'], password: 'password123' },
  { id: 'user-workshop-2', name: 'Usuario Taller 2', email: 'taller2@invento.com', role: 'workshop', designations: ['taller'], password: 'password123' },
  { id: 'user-full-1', name: 'Usuario Completo', email: 'completo@invento.com', role: 'shop', designations: ['tienda', 'taller'], password: 'password123' },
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
    deliveryDate: new Date(new Date().getTime() + 4 * 24 * 60 * 60 * 1000), // 4 days from now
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
    deliveryDate: new Date(new Date().getTime() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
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
    deliveryDate: new Date(new Date().getTime() + 20 * 24 * 60 * 60 * 1000),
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
    deliveryDate: new Date(new Date().getTime() + 4 * 24 * 60 * 60 * 1000), // 4 days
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
    deliveryDate: new Date(), // Vence hoy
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
    deliveryDate: new Date(new Date().getTime() - 10 * 24 * 60 * 60 * 1000), // Completed 10 days ago
    status: 'completed',
    shopLocation: 'Tienda Principal',
    assignedWorkshopId: 'user-workshop-1',
    files: [],
    progressPhotos: [],
    usedMaterials: ['Pegamento para ABS', 'Filamento de ABS para parchear'],
    procedures: ['Pegado de piezas rotas.', 'Reforzado con parche impreso en 3D.'],
  },
  {
    id: 'contract-004',
    quotationId: 'quote-006',
    client: { name: 'Sarah Miller', email: 'sarah.m@example.com', phone: '555-1122' },
    projectDescription: 'Prototipo de dron que no funcionó.',
    totalAmount: 300,
    advanceAmount: 150,
    deliveryDate: new Date(new Date().getTime() - 5 * 24 * 60 * 60 * 1000), // Failed 5 days ago
    status: 'failed',
    shopLocation: 'Tienda Secundaria',
    assignedWorkshopId: 'user-workshop-2',
    files: [],
    progressPhotos: [],
    usedMaterials: ['Fibra de carbono', 'Componentes electrónicos'],
    procedures: ['Ensamblaje fallido', 'Cortocircuito en la placa base'],
  },
  {
    id: 'contract-005',
    quotationId: 'quote-007',
    client: { name: 'David Wilson', email: 'david.w@example.com', phone: '555-3344' },
    projectDescription: 'Figuras personalizadas para juegos de mesa.',
    totalAmount: 85,
    advanceAmount: 40,
    deliveryDate: new Date(new Date().getTime() - 2 * 24 * 60 * 60 * 1000), // Completed 2 days ago
    status: 'completed',
    shopLocation: 'Tienda Principal',
    assignedWorkshopId: 'user-workshop-1',
    files: [],
    progressPhotos: [],
    usedMaterials: ['Resina de alta definición'],
    procedures: ['Impresión en resina', 'Curado UV', 'Pintado a mano'],
  },
  {
    id: 'contract-006',
    quotationId: 'quote-008',
    client: { name: 'Chris Green', email: 'chris.g@example.com', phone: '555-6677' },
    projectDescription: 'Llaveros corporativos con logo.',
    totalAmount: 250,
    advanceAmount: 125,
    deliveryDate: new Date(new Date().getTime() + 2 * 24 * 60 * 60 * 1000), // Vence en 2 días
    status: 'in_process',
    shopLocation: 'Tienda Principal',
    assignedWorkshopId: 'user-workshop-2',
    files: [],
    progressPhotos: [],
    usedMaterials: [],
    procedures: [],
  },
  {
    id: 'contract-007',
    quotationId: 'quote-009',
    client: { name: 'Amanda Blue', email: 'amanda.b@example.com', phone: '555-8899' },
    projectDescription: 'Cartel de neón personalizado.',
    totalAmount: 450,
    advanceAmount: 225,
    deliveryDate: new Date(new Date().getTime() - 1 * 24 * 60 * 60 * 1000), // Venció ayer
    status: 'in_process',
    shopLocation: 'Tienda Secundaria',
    assignedWorkshopId: 'user-workshop-2',
    files: [],
    progressPhotos: [],
    usedMaterials: [],
    procedures: [],
  },
];

export function getContractsForWorkshop(workshopId: string): Contract[] {
    return mockContracts.filter(c => c.assignedWorkshopId === workshopId);
}

export function findContractById(contractId: string): Contract | undefined {
    return mockContracts.find(c => c.id === contractId);
}

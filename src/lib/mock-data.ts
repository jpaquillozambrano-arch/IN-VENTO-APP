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

const addDays = (date: Date, days: number) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
}
const today = new Date();

export const mockContracts: Contract[] = [
  // Due in 5 days (Green)
  {
    id: 'contract-001',
    quotationId: 'quote-001',
    client: { name: 'John Doe', email: 'john.d@example.com', phone: '555-1234' },
    projectDescription: 'Carcasa de teléfono impresa en 3D personalizada con logo.',
    totalAmount: 50,
    advanceAmount: 25,
    deliveryDate: addDays(today, 5),
    status: 'in_process',
    shopLocation: 'Tienda Principal',
    assignedWorkshopId: 'user-workshop-1',
    files: ['blueprint'],
    progressPhotos: ['progress-shot'],
    usedMaterials: ['Filamento PLA - 200g'],
    procedures: ['Impresión 3D a 0.2mm de altura de capa.'],
  },
  // Due in 4 days (Yellow)
   {
    id: 'contract-002',
    quotationId: 'quote-004',
    client: { name: 'Emily White', email: 'emily.w@example.com', phone: '555-4321' },
    projectDescription: 'Set de 10 posavasos de madera grabados a medida.',
    totalAmount: 120,
    advanceAmount: 60,
    deliveryDate: addDays(today, 4),
    status: 'in_process',
    shopLocation: 'Tienda Principal',
    assignedWorkshopId: 'user-workshop-1',
    files: [],
    progressPhotos: [],
    usedMaterials: [],
    procedures: [],
  },
  // Due in 3 days (Orange)
   {
    id: 'contract-003',
    quotationId: 'quote-005',
    client: { name: 'Michael Brown', email: 'michael.b@example.com', phone: '555-9876' },
    projectDescription: 'Reparación de una pieza de plástico rota.',
    totalAmount: 40,
    advanceAmount: 20,
    deliveryDate: addDays(today, 3),
    status: 'in_process',
    shopLocation: 'Tienda Principal',
    assignedWorkshopId: 'user-workshop-1',
    files: [],
    progressPhotos: [],
    usedMaterials: [],
    procedures: [],
  },
  // Due in 2 days (Amber)
  {
    id: 'contract-004',
    quotationId: 'quote-006',
    client: { name: 'Sarah Miller', email: 'sarah.m@example.com', phone: '555-1122' },
    projectDescription: 'Prototipo de dron.',
    totalAmount: 300,
    advanceAmount: 150,
    deliveryDate: addDays(today, 2),
    status: 'in_process',
    shopLocation: 'Tienda Secundaria',
    assignedWorkshopId: 'user-workshop-2',
    files: [],
    progressPhotos: [],
    usedMaterials: [],
    procedures: [],
  },
  // Due in 1 day (Red)
  {
    id: 'contract-005',
    quotationId: 'quote-007',
    client: { name: 'David Wilson', email: 'david.w@example.com', phone: '555-3344' },
    projectDescription: 'Figuras personalizadas para juegos de mesa.',
    totalAmount: 85,
    advanceAmount: 40,
    deliveryDate: addDays(today, 1),
    status: 'in_process',
    shopLocation: 'Tienda Principal',
    assignedWorkshopId: 'user-workshop-1',
    files: [],
    progressPhotos: [],
    usedMaterials: [],
    procedures: [],
  },
  // Due Today (Red)
  {
    id: 'contract-006',
    quotationId: 'quote-008',
    client: { name: 'Chris Green', email: 'chris.g@example.com', phone: '555-6677' },
    projectDescription: 'Llaveros corporativos con logo.',
    totalAmount: 250,
    advanceAmount: 125,
    deliveryDate: today,
    status: 'in_process',
    shopLocation: 'Tienda Principal',
    assignedWorkshopId: 'user-workshop-2',
    files: [],
    progressPhotos: [],
    usedMaterials: [],
    procedures: [],
  },
  // Overdue (Red)
  {
    id: 'contract-007',
    quotationId: 'quote-009',
    client: { name: 'Amanda Blue', email: 'amanda.b@example.com', phone: '555-8899' },
    projectDescription: 'Cartel de neón personalizado.',
    totalAmount: 450,
    advanceAmount: 225,
    deliveryDate: addDays(today, -1),
    status: 'in_process',
    shopLocation: 'Tienda Secundaria',
    assignedWorkshopId: 'user-workshop-2',
    files: [],
    progressPhotos: [],
    usedMaterials: [],
    procedures: [],
  },
    // Completed
  {
    id: 'contract-008',
    quotationId: 'quote-010',
    client: { name: 'Laura Black', email: 'laura.b@example.com', phone: '555-1010' },
    projectDescription: 'Trofeos para evento deportivo.',
    totalAmount: 500,
    advanceAmount: 250,
    deliveryDate: addDays(today, -10),
    status: 'completed',
    shopLocation: 'Tienda Principal',
    assignedWorkshopId: 'user-workshop-1',
    files: [],
    progressPhotos: [],
    usedMaterials: ['Acrílico', 'Base de madera'],
    procedures: ['Corte láser', 'Grabado', 'Ensamblaje'],
  },
    // Failed
  {
    id: 'contract-009',
    quotationId: 'quote-011',
    client: { name: 'Robert Red', email: 'robert.r@example.com', phone: '555-1212' },
    projectDescription: 'Maqueta interactiva con luces.',
    totalAmount: 600,
    advanceAmount: 300,
    deliveryDate: addDays(today, -5),
    status: 'failed',
    shopLocation: 'Tienda Principal',
    assignedWorkshopId: 'user-workshop-2',
    files: [],
    progressPhotos: [],
    usedMaterials: ['MDF', 'LEDs', 'Arduino'],
    procedures: ['Corte láser', 'Soldadura', 'Programación fallida'],
  },
  // ---- New Simulated Contracts ----
  {
    id: 'contract-010',
    quotationId: 'quote-012',
    client: { name: 'Olivia Orange', email: 'olivia.o@example.com', phone: '555-2323' },
    projectDescription: 'Letrero de boda de madera personalizado.',
    totalAmount: 180,
    advanceAmount: 90,
    deliveryDate: addDays(today, 6), // Due in 6 days
    status: 'in_process',
    shopLocation: 'Tienda Principal',
    assignedWorkshopId: 'user-workshop-1',
    files: [],
    progressPhotos: [],
    usedMaterials: ['Madera de pino', 'Pintura blanca'],
    procedures: ['Corte CNC', 'Lijado', 'Pintura'],
  },
  {
    id: 'contract-011',
    quotationId: 'quote-013',
    client: { name: 'William White', email: 'will.w@example.com', phone: '555-3434' },
    projectDescription: 'Piezas de ajedrez personalizadas impresas en 3D.',
    totalAmount: 220,
    advanceAmount: 110,
    deliveryDate: addDays(today, 12), // Due in 12 days
    status: 'in_process',
    shopLocation: 'Tienda Secundaria',
    assignedWorkshopId: 'user-workshop-2',
    files: ['3d-model'],
    progressPhotos: [],
    usedMaterials: ['Resina gris - 500ml'],
    procedures: ['Impresión 3D SLA', 'Curado UV', 'Pintura de detalles'],
  },
  {
    id: 'contract-012',
    quotationId: 'quote-014',
    client: { name: 'Penelope Purple', email: 'penny.p@example.com', phone: '555-4545' },
    projectDescription: 'Prototipo de carcasa de producto electrónico.',
    totalAmount: 350,
    advanceAmount: 175,
    deliveryDate: addDays(today, -35), // Completed last month
    status: 'completed',
    shopLocation: 'Tienda Principal',
    assignedWorkshopId: 'user-workshop-1',
    files: [],
    progressPhotos: [],
    usedMaterials: ['Filamento ABS - 1kg'],
    procedures: ['Impresión 3D FDM', 'Post-procesado con acetona'],
  },
  {
    id: 'contract-013',
    quotationId: 'quote-015',
    client: { name: 'George Green', email: 'george.g@example.com', phone: '555-5656' },
    projectDescription: 'Serie de engranajes para un proyecto de robótica.',
    totalAmount: 95,
    advanceAmount: 50,
    deliveryDate: addDays(today, -40), // Completed last month
    status: 'completed',
    shopLocation: 'Tienda Secundaria',
    assignedWorkshopId: 'user-workshop-2',
    files: [],
    progressPhotos: [],
    usedMaterials: ['Filamento PETG - 300g'],
    procedures: ['Impresión 3D de alta precisión'],
  },
  {
    id: 'contract-014',
    quotationId: 'quote-016',
    client: { name: 'Fiona Fire', email: 'fiona.f@example.com', phone: '555-6767' },
    projectDescription: 'Intento de escultura de metal compleja.',
    totalAmount: 800,
    advanceAmount: 400,
    deliveryDate: addDays(today, -15), // Failed this month
    status: 'failed',
    shopLocation: 'Tienda Principal',
    assignedWorkshopId: 'user-workshop-1',
    files: [],
    progressPhotos: [],
    usedMaterials: ['Acero', 'Soldadura'],
    procedures: ['Corte por plasma', 'Soldadura TIG fallida debido a la complejidad'],
  },
];

export function getContractsForWorkshop(workshopId: string): Contract[] {
    return mockContracts.filter(c => c.assignedWorkshopId === workshopId);
}

export function findContractById(contractId: string): Contract | undefined {
    return mockContracts.find(c => c.id === contractId);
}

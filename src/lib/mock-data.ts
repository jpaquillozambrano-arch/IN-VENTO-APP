import type { User, Quotation, Contract, UserRole } from './types';

export const mockUsers: User[] = [
  { id: 'user-shop-1', name: 'Main Street Shop', email: 'shop@invento.com', role: 'shop', location: 'New York' },
  { id: 'user-workshop-1', name: 'Downtown Workshop', email: 'workshop@invento.com', role: 'workshop', location: 'New York' },
  { id: 'user-admin-1', name: 'Admin User', email: 'admin@invento.com', role: 'admin' },
];

export const mockQuotations: Quotation[] = [
  {
    id: 'quote-001',
    client: { name: 'John Doe', email: 'john.d@example.com', phone: '555-1234' },
    projectDescription: 'Custom 3D printed phone case with logo.',
    materials: [{ item: 'PLA Filament', cost: 15 }, { item: 'TPU Filament', cost: 5 }],
    totalPrice: 50,
    status: 'approved',
    creationDate: new Date('2024-05-10'),
    deliveryDate: new Date('2024-05-20'),
    files: ['blueprint'],
  },
  {
    id: 'quote-002',
    client: { name: 'Jane Smith', email: 'jane.s@example.com', phone: '555-5678' },
    projectDescription: 'Laser cut acrylic stand for a laptop.',
    materials: [{ item: 'Acrylic Sheet', cost: 25 }],
    totalPrice: 75,
    status: 'pending',
    creationDate: new Date('2024-05-12'),
    deliveryDate: new Date('2024-05-25'),
    files: [],
  },
    {
    id: 'quote-003',
    client: { name: 'Peter Jones', email: 'peter.j@example.com', phone: '555-8765' },
    projectDescription: 'Architectural model for a new building.',
    materials: [{ item: 'ABS Filament', cost: 150 }, { item: 'Support Material', cost: 30 }],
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
    projectDescription: 'Custom 3D printed phone case with logo.',
    totalAmount: 50,
    advanceAmount: 25,
    deliveryDate: new Date('2024-05-20'),
    status: 'in_process',
    shopLocation: 'Main Street Shop',
    assignedWorkshopId: 'user-workshop-1',
    files: ['blueprint'],
    progressPhotos: ['progress-shot'],
    usedMaterials: ['PLA Filament - 200g'],
    procedures: ['3D printing at 0.2mm layer height.'],
  },
   {
    id: 'contract-002',
    quotationId: 'quote-004',
    client: { name: 'Emily White', email: 'emily.w@example.com', phone: '555-4321' },
    projectDescription: 'Set of 10 custom engraved wooden coasters.',
    totalAmount: 120,
    advanceAmount: 60,
    deliveryDate: new Date('2024-06-05'),
    status: 'in_process',
    shopLocation: 'Main Street Shop',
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
    projectDescription: 'Repair of a broken plastic part.',
    totalAmount: 40,
    advanceAmount: 20,
    deliveryDate: new Date('2024-05-18'),
    status: 'completed',
    shopLocation: 'Main Street Shop',
    assignedWorkshopId: 'user-workshop-1',
    files: [],
    progressPhotos: [],
    usedMaterials: ['ABS glue', 'ABS filament for patching'],
    procedures: ['Glued broken pieces.', 'Reinforced with 3D printed patch.'],
  },
];

export function getContractsForWorkshop(workshopId: string): Contract[] {
    return mockContracts.filter(c => c.assignedWorkshopId === workshopId);
}

export function findContractById(contractId: string): Contract | undefined {
    return mockContracts.find(c => c.id === contractId);
}

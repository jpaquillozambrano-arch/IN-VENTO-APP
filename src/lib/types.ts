export type UserRole = 'admin' | 'shop' | 'workshop';
export type UserDesignation = 'tienda' | 'taller';

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  designations: UserDesignation[];
  password?: string;
  location?: string; // This can be deprecated or used for a primary location display
};

export type Client = {
  name: string;
  email: string;
  phone: string;
};

export type QuotationStatus = 'pending' | 'approved' | 'rejected';

export type Material = {
  item: string;
  cost: number;
};

export type Quotation = {
  id: string;
  client: Client;
  projectDescription: string;
  materials: Material[];
  totalPrice: number;
  status: QuotationStatus;
  creationDate: Date;
  deliveryDate: Date;
  files: string[];
};

export type ContractStatus = 'in_process' | 'completed' | 'failed';
export type Contract = {
  id:string;
  quotationId: string;
  client: Client;
  projectDescription: string;
  materials: Material[];
  totalAmount: number;
  advanceAmount: number;
  deliveryDate: Date;
  status: ContractStatus;
  shopLocation: string;
  assignedWorkshopId: string;
  files: string[];
  progressPhotos: string[];
  usedMaterials: string[];
  procedures: string[];
  projectLinks?: string;
  progress: number;
  closingDocumentType?: 'factura' | 'boleta' | 'ticket';
  closingDocumentData?: any;
};

export type CompletedProject = {
  id: string;
  client: Client;
  description: string;
  finalPhotos: string[];
  deliveryDate: Date;
  finalStatus: string;
};

export type StockOrderStatus = 'pending' | 'accepted' | 'in_process' | 'shipped' | 'received' | 'cancelled';

export type StockOrderItem = {
  name: string;
  quantity: number;
  description?: string;
};

export type StockOrder = {
  id: string;
  requestedBy: string; // User ID of the shop user
  items: StockOrderItem[];
  status: StockOrderStatus;
  creationDate: Date;
  completionDate?: Date;
  workshopNotes?: string;
  shopNotes?: string;
  assignedWorkshopId?: string;
};

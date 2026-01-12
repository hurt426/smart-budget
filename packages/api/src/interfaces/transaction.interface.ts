export interface Transaction {
  id: string;
  date: Date;
  payee: string;
  category: string;
  amount: number;
  account: string;
  notes: string;
}

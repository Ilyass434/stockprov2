import { getSuppliersAction } from './actions'
import FournisseursClient from './fournisseurs-client'

export default async function FournisseursPage() {
  const suppliers = await getSuppliersAction()
  return <FournisseursClient initialSuppliers={suppliers} />
}

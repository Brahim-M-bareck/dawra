export type Group = {
  id: string
  name: string
  monthly_amount: number
  invite_code: string
  admin_id: string
}
export type Member = { user_id: string; profiles: { display_name: string } }
export type Contribution = {
  group_id: string
  user_id: string
  month: string
  paid: boolean
}
export type DrawEntry = { group_id: string; user_id: string; position: number }
export const money = (amount: number) =>
  `${new Intl.NumberFormat('fr-FR').format(amount)} MRU`
export function message(error: unknown): string {
  const text = (error as { message?: string })?.message ?? ''
  if (
    /Connexion|Nom ou montant|Code introuvable|Le tirage|Seul l|Il faut/.test(
      text,
    )
  )
    return text
  if (/rate|too many/i.test(text))
    return 'Trop de tentatives. Réessayez dans quelques minutes.'
  return 'Une erreur est survenue. Vérifiez votre connexion et réessayez.'
}

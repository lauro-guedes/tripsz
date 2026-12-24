# Modelos de e-mail do Supabase

Cole cada arquivo em Supabase → Authentication → Emails (Templates):

| Arquivo | Modelo no Supabase | Assunto sugerido |
|---|---|---|
| confirmacao.html | Confirm sign up | Confirme seu e-mail — Vou de Arquibancada |
| recuperar-senha.html | Reset password | Redefina sua senha — Vou de Arquibancada |
| link-magico.html | Magic link | Seu link de acesso — Vou de Arquibancada |
| convite.html | Invite user | Você foi convidado — Vou de Arquibancada |
| trocar-email.html | Change email address | Confirme o novo e-mail — Vou de Arquibancada |

Os links usam `{{ .ConfirmationURL }}`, que é montado a partir da **Site URL** configurada no Supabase.
O nome do remetente só pode mudar com SMTP próprio (Authentication → SMTP Settings).

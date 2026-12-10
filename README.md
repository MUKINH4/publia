# Publia — protótipo de integração com Mercado Livre

Este protótipo inicia a Fase 0 do plano: testar OAuth, renovação de tokens, identidade da conta e atributos de categoria antes de construir a aplicação completa. Ele não publica anúncios.

## Landing page

O site público do projeto está em `apps/web` e usa Next.js. Para executar localmente:

```powershell
Set-Location apps\web
npm.cmd run dev
```

Abra `http://localhost:3000`. Para validar a versão de produção, rode `npm.cmd run lint`, `npm.cmd run typecheck` e `npm.cmd run build` dentro de `apps\web`.

A rota `/login` já tem a interface de acesso, mas a autenticação ainda não foi conectada; o formulário fica desativado para não sugerir que o login está disponível.

### Descrição para o DevCenter

> Publia é uma aplicação independente em desenvolvimento para ajudar pequenos vendedores a preparar anúncios no Mercado Livre. Organiza fotos e dados do produto, sinaliza informações que precisam de confirmação e sugere textos com IA. O vendedor revisa as informações e aprova cada publicação. O projeto também prevê uma estimativa de margem baseada nos dados informados pelo usuário.

Use `https://publia-eight.vercel.app/` como endereço do site no DevCenter. Essa URL é diferente da URI de redirecionamento OAuth (`ML_REDIRECT_URI`), que no protótipo continua local em `http://localhost:3000/auth/callback`. Antes de disponibilizar a integração publicamente, definir também canal de suporte e políticas de privacidade/uso.

## Requisitos

- Node.js 22.18 ou superior
- Aplicação criada no DevCenter do Mercado Livre
- Usuário de teste e URI de redirecionamento `http://localhost:3000/auth/callback` cadastrada na aplicação

## Preparar e executar

1. Copie `.env.example` para `.env`.
2. Preencha `ML_CLIENT_ID` e `ML_CLIENT_SECRET` com os valores da aplicação do DevCenter.
3. Gere uma chave de criptografia local e coloque-a em `ML_TOKEN_ENCRYPTION_KEY`:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
   ```

4. Instale e verifique:

   ```powershell
   npm install
   npm run typecheck
   npm run dev
   ```

5. Abra `http://localhost:3000/auth/login` e autorize o usuário de teste.
6. Consulte `http://localhost:3000/api/me` e liste as categorias em `http://localhost:3000/api/sites/MLB/categories`.
7. Após escolher uma categoria, consulte seus atributos em `http://localhost:3000/api/categories/MLB-CATEGORY-ID/attributes`.

O callback valida `state`, troca o código por tokens e guarda a resposta cifrada em `data/tokens.enc`. Renovações substituem e persistem o novo refresh token. A chave e o arquivo de tokens não devem ser compartilhados; ambos estão excluídos do Git.

Se a aplicação estiver configurada para outra porta ou URI, atualize `PORT`, `ML_REDIRECT_URI` e a URL cadastrada no DevCenter para que sejam exatamente iguais.

## Próximo passo

Depois de confirmar OAuth, categoria e atributos com uma conta de teste, selecionar um produto de acrílico e completar o teste de publicação manualmente autorizado antes de iniciar a fundação do MVP.

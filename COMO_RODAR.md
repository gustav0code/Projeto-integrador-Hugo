# GymSystem — Como Rodar

## Pré-requisitos
- .NET 8 SDK
- Node.js 18+

## Backend (C#)

```bash
cd backend
dotnet restore
dotnet run
```
API disponível em: http://localhost:5000
Swagger: http://localhost:5000/swagger

## Frontend (React)

```bash
cd frontend
npm install
npm run dev
```
App disponível em: http://localhost:5173

## Contas de acesso

| Tipo    | Email                    | Senha    |
|---------|--------------------------|----------|
| Admin   | admin@academia.com       | admin123 |
| Membro  | carlos@email.com         | senha123 |
| Membro  | ana@email.com            | senha123 |
| Membro  | julia@email.com          | senha123 |

---

## Funcionalidades

### Admin
- Dashboard com gráficos de receita e ranking dos melhores membros
- Gestão de membros (CRUD completo + cadastro com email/senha)
- Controle financeiro (cobranças, registrar pagamentos, filtros por status)
- Gerenciamento de planos (CRUD, cores, benefícios, bônus de XP)
- Catálogo de exercícios (CRUD por grupo muscular)

### Membro (Portal Gamificado)
- Tela inicial com card de personagem (nível, XP, título, sequência)
- Sistema de treino completo (cronômetro, séries, reps, pesos)
- Detecção automática de Personal Records (PR)
- Histórico de treinos com detalhes de cada série
- Ranking global, semanal e por sequência (streak)
- Sistema de conquistas (Comum, Raro, Épico, Lendário)
- Perfil customizável (classe, cor do avatar)

### Sistema de Gamificação
- Níveis 1–50 com títulos: Novato → Guerreiro → Veterano → Elite → Mestre → Lenda
- XP por treino: base + exercícios + volume + streak + PRs
- Bônus de XP por plano (Pro +20%, Elite +50%)
- 12 conquistas com condições variadas
- Pontos para ranking semanal e global

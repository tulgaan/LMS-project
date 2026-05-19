# Team 2 - Бие даалт 3 Backend

NodeJS + ExpressJS дээр Team 2-ын даалгаврын хэсэгт зориулж 3 шинэ backend endpoint нэмсэн.

## Endpoint-ууд

1. `GET /api/team2/teacher/dashboard-summary?role=teacher`
   - Багшийн dashboard summary статистик буцаана.

2. `GET /api/team2/users/:user_id/submission-history`
   - Оюутны даалгавар илгээсэн түүх буцаана.

3. `POST /api/team2/submission-comments`
   - Багш/админ submission дээр comment үлдээнэ.

## Ажиллуулах

```bash
cd server/team2
npm install
npm run dev
```

API root:

```txt
http://localhost:5002
```

## Test

```bash
npm test
```

## Docker

```bash
docker compose up --build
```

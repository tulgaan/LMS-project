# Team 2 — Даалгаврын хэсэг / API Role хувилбар

## Ажиллуулах

```bash
cd /Users/gantulga/Desktop/lms-w6
npm run install:client
npm run dev
```

эсвэл:

```bash
cd /Users/gantulga/Desktop/lms-w6/client
npm install
npm run dev
```

Browser:

```txt
http://localhost:5173/team2
```

## API login тест хэрэглэгчид

- admin@must.edu.mn / 123
- schooladmin@must.edu.mn / 123
- schoolteacher@must.edu.mn / 123
- schoolstudent@must.edu.mn / 123

## Хийгдсэн route-ууд

- `/team2`
- `/team2/login`
- `/team2/courses/101/submissions`
- `/team2/courses/101/lessons/3/submissions`
- `/team2/courses/101/lessons/3/submissions/create`
- `/team2/courses/101/lessons/3/submissions/502/edit`

## API холболт

- POST `https://todu.mn/bs/lms/v1/token/email`
- GET `https://todu.mn/bs/lms/v1/users/me`
- Submission endpoint-уудыг API руу дуудна. Хэрэв backend дээр тухайн submission endpoint байхгүй/алдаа өгвөл demo тасрахгүйгээр localStorage fallback ашиглана.

Team 2 Assignment 3 - Fixed version

Зассан зүйлс:
1. Frontend API URL-г todu.mn-ээс http://localhost:5002/api/team2 болгосон.
2. localStorage fallback устгасан. Одоо frontend дээр харагдах submission data нь backend -> MongoDB -> Compass-оос ирнэ.
3. Backend дээр POST /api/team2/courses/:course_id/lessons/:lesson_id/submissions нэмсэн.
4. Backend дээр GET /api/team2/submissions, GET /api/team2/courses/:course_id/submissions нэмсэн.
5. Backend дээр local mock login нэмсэн: нууц үг бүгд 123.

Ажиллуулах:
1) MongoDB асаалттай байх ёстой. Compass connection: 127.0.0.1:27017
2) Backend:
   cd server/team2
   npm install
   npm start
3) Frontend:
   cd client
   npm install
   npm run dev
4) Browser:
   http://localhost:5173/team2

Login жишээ:
- schoolstudent@must.edu.mn / 123
- schoolteacher@must.edu.mn / 123

Compass дээр шалгах:
Database: team2_lms
Collection: submissions

Frontend submit хийхэд шинэ document Compass дээр submissions collection дотор нэмэгдэнэ.

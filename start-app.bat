@echo off
echo Starting Store Rating System...

cd backend
start cmd /k "npm start"
cd..

cd frontend
start cmd /k "npm start"
cd..

echo Application started!
echo Frontend: http://localhost:3000
echo Backend: http://localhost:5000
pause

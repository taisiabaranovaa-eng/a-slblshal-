# open-audio-disk

Simple Express server for uploading and serving audio (or any) files.

Requirements
- Node.js 16+ (ES modules support)
- npm

Install
1. npm install

Run
1. npm start
2. Open http://localhost:3000 to upload a file, or use the endpoints below.

Endpoints / Как отправлять файлы
- GET / : simple upload form (open in browser).
- POST /upload : multipart/form-data; поле формы и имя файла — `file`.
  Русский: Отправляйте файлы на /upload (multipart/form-data, поле "file"). Файлы будут сохранены в папку uploads/ в корне проекта.
- GET /files : JSON list of uploaded files.
- GET /files/:filename : download a file.
- Static files exposed at /uploads/:filename

Примеры / Examples
- curl (upload):
  curl -X POST -F "file=@/path/to/your-audio.mp3" http://localhost:3000/upload

- curl (list):
  curl http://localhost:3000/files

Notes
- Uploaded files are stored in the `uploads/` directory inside the project root.
- Filenames are generated using UUID and keep the original extension.
- Adjust multer limits in `server.js` as needed.

Если нужно, я могу:
- добавить инструкции по Docker, CORS или аутентификации,
- подготовить пример клиента для загрузки,
- или обновить README в ветке main при мерже PR.
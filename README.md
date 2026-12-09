# RBLZ Express Deployment

## 1. Connect MongoDB Atlas

The login uses these server-only environment variables. Add them locally in `.env` and in Render Environment Variables:

```env
ADMIN_EMAIL=admin@school.local
ADMIN_PASSWORD=replace-with-a-long-random-password
JWT_SECRET=replace-with-a-long-random-secret
```

1. Create an Atlas project and a database deployment.
2. Create a **database user** with a strong password and read/write access to the application database.
3. In **Network Access**, add your current IP address for local development. For a basic Render deployment, add `0.0.0.0/0` only if necessary, and keep the database user credentials strong.
4. Copy the Atlas Node.js connection string and replace `<password>` with the URL-encoded database-user password.
5. Update the local `.env` file (never commit this file):

   ```env
   PORT=3000
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/student_management?retryWrites=true&w=majority
   ```

6. Run `npm start` and verify that the console prints `Connected to MongoDB`.

## 2. Push to GitHub

The `.gitignore` already excludes `.env` and `node_modules`. Do not add the Atlas connection string to source code, GitHub, or screenshots.

```bash
git init
git add .
git commit -m "Prepare app for deployment"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repository>.git
git push -u origin main
```

## 3. Deploy on Render

1. In Render, select **New → Web Service**, then connect the GitHub repository.
2. Use these settings:

   | Setting | Value |
   | --- | --- |
   | Runtime | Node |
   | Build Command | `npm install` |
   | Start Command | `npm start` |
3. In **Environment**, add `MONGO_URI` with the same Atlas connection string. Do not upload the local `.env` file.
4. Deploy the service. Render provides an `onrender.com` URL after a successful deployment.

Future pushes to the selected GitHub branch automatically trigger a new Render deployment.

# Aambo Backend - Deployment Guide

## Option 1: Deploy to Railway (Recommended)

Railway provides free MongoDB and easy deployment.

### Steps:

1. **Create Railway Account**
   - Go to https://railway.app
   - Sign up with GitHub

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose `aambo-backend` repository

3. **Add MongoDB**
   - Click "New" → "Database" → "Add MongoDB"
   - Railway will provision a MongoDB instance
   - Connection string will be automatically available as `MONGO_URL`

4. **Configure Environment Variables**
   - Go to project settings → Variables
   - Add these variables:
     ```
     NODE_ENV=production
     PORT=${{PORT}}
     MONGODB_URI=${{MONGO_URL}}
     CORS_ORIGIN=*
     ```

5. **Deploy**
   - Railway will auto-deploy on push
   - Get your public URL from dashboard
   - Example: `https://aambo-backend-production.up.railway.app`

6. **Seed Database**
   ```bash
   # From Railway dashboard, open terminal and run:
   npm run seed
   ```

## Option 2: Deploy to Render

### Steps:

1. **Create Render Account**
   - Go to https://render.com
   - Sign up with GitHub

2. **Create Web Service**
   - Click "New +" → "Web Service"
   - Connect GitHub repository

3. **Configure Service**
   - Name: `aambo-backend`
   - Environment: `Node`
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
   - Instance Type: Free

4. **Add MongoDB Atlas**
   - Go to https://mongodb.com/cloud/atlas
   - Create free cluster
   - Get connection string

5. **Add Environment Variables**
   ```
   NODE_ENV=production
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/aambo?retryWrites=true&w=majority
   CORS_ORIGIN=*
   ```

6. **Deploy**
   - Render will auto-deploy
   - Get URL: `https://aambo-backend.onrender.com`

## Option 3: Local Testing with MongoDB Atlas

If you don't want to set up local MongoDB:

1. **Create MongoDB Atlas Account**
   - Go to https://mongodb.com/cloud/atlas
   - Sign up for free tier

2. **Create Cluster**
   - Click "Build a Database"
   - Choose FREE tier
   - Select region closest to you

3. **Configure Access**
   - Database Access: Create user with password
   - Network Access: Add IP `0.0.0.0/0` (allow all for testing)

4. **Get Connection String**
   - Click "Connect" → "Connect your application"
   - Copy connection string
   - Replace `<password>` with your password

5. **Update .env**
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/aambo?retryWrites=true&w=majority
   ```

6. **Run Locally**
   ```bash
   npm run seed  # Seed database
   npm run dev   # Start server
   ```

## Testing the API

Once deployed, test with:

```bash
# Health check
curl https://your-api-url.com/health

# Get surnames (with dev token)
curl -H "Authorization: Bearer dev-token" \
  https://your-api-url.com/api/directory/surnames

# Get dashboard
curl https://your-api-url.com/api/dashboard
```

## Update Frontend

Update your React Native app to use the deployed API:

```typescript
// frontend/src/services/instance.ts
const prefixUrl = 'https://your-api-url.com/api/';
```

Or use environment variable:

```
// frontend/.env
API_URL=https://your-api-url.com
```

## Monitoring

### Railway
- View logs in Railway dashboard
- Monitor metrics and resource usage

### Render
- View logs in Render dashboard
- Free tier sleeps after inactivity (wakes on request)

## Troubleshooting

### MongoDB Connection Error
- Check connection string format
- Verify network access in MongoDB Atlas
- Ensure user credentials are correct

### Deployment Fails
- Check Node version (>=18 required)
- Verify all environment variables are set
- Review build logs for errors

### CORS Errors
- Set `CORS_ORIGIN` to your frontend URL
- Or use `*` for testing (not recommended for production)

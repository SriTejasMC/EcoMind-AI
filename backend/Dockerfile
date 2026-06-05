# Use the official Node.js 18 image as base
FROM node:18-alpine

# Create app directory
WORKDIR /usr/src/app

# Install app dependencies
# A wildcard is used to ensure both package.json AND package-lock.json are copied
COPY package*.json ./

# Install dependencies for production
RUN npm ci --only=production

# Bundle app source
COPY . .

# Set environment to production
ENV NODE_ENV=production

# Expose port (default 5000, Render handles this dynamically via PORT env var)
EXPOSE 5000

# Start the server
CMD [ "node", "server.js" ]

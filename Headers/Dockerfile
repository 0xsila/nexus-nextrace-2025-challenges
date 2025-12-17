FROM node:18-alpine

# Set working directory inside the container
WORKDIR /app

# Copy dependency files first (for efficient caching)
COPY challenge/package*.json ./

# Install only production dependencies
RUN npm install --omit=dev

# Copy the rest of the challenge files
COPY challenge/ .

# Expose the app port
EXPOSE 3006

# Start the app
CMD ["node", "app.js"]


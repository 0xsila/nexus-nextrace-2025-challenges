FROM node:18-alpine

WORKDIR /app

# Copy package.json (and package-lock.json if it exists)
COPY challenge/package*.json ./

# Install dependencies
RUN npm install --omit=dev

# Copy the rest of the app
COPY challenge/ .

EXPOSE 3008

CMD ["node", "app.js"]

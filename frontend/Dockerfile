FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

# Build for production? No, user said "Frontend: Build from ./frontend. Map port 3000:5173 (Assuming Vite)."
# And "How to test this locally... docker-compose up --build". 
# Usually for dev we run `npm run dev`.
# But in docker-compose, if we want to expose 5173 to 3000, we can.
# However, Vite dev server needs `--host` to be accessible from outside container.
# The user's prompt says "Map port 3000:5173".
# So container listens on 5173.
# I will use `npm run dev -- --host`

CMD ["npm", "run", "dev", "--", "--host"]

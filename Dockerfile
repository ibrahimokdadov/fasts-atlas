FROM nginx:alpine
COPY index.html fasts.js fasts-data.js world.js fasts-table.html fasts-table.js /usr/share/nginx/html/
EXPOSE 80

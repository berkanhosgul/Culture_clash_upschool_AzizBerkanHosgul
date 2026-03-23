FROM nginx:alpine

# Copy local game files to the default Nginx public HTML directory
COPY . /usr/share/nginx/html

# Expose HTTP port
EXPOSE 80

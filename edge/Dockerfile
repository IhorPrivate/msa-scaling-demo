# Build context is the edge folder: docker build -t scaleshop/edge:dev edge
FROM nginx:1.30-alpine
# The official image renders /etc/nginx/templates/*.template with envsubst into /etc/nginx/conf.d/ on start.
COPY templates/default.conf.template /etc/nginx/templates/default.conf.template
EXPOSE 80

FROM node:24-bookworm-slim
WORKDIR /app
COPY index.html app.js styles.css indoor-model.css hdz-model-viewer.css blue-theme.css refined-layout.css ./
COPY indoor-3d.js hdz-model-viewer.js hdz-offline-data.js ruc-model-data.js szj-model-data.js ruc-route-rules.js ruc-model-viewer.js ./
COPY shared-server.cjs shared-reports.js shared-reports.css report-catalog.json ./
COPY assets ./assets
COPY vendor ./vendor
RUN mkdir -p /data && chown node:node /data
USER node
ENV HOST=0.0.0.0 PORT=8766 HAOZOU_DB=/data/reports.sqlite
EXPOSE 8766
CMD ["node", "shared-server.cjs"]

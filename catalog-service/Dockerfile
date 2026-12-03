# Build context is the repository root:
#   docker build -f catalog-service/Dockerfile -t scaleshop/catalog-service:dev .
FROM maven:3.9-eclipse-temurin-25 AS build
WORKDIR /workspace
COPY pom.xml .
COPY catalog-service/pom.xml catalog-service/pom.xml
COPY cart-service/pom.xml cart-service/pom.xml
COPY catalog-service/src catalog-service/src
RUN --mount=type=cache,target=/root/.m2 \
    mvn -B -q -pl catalog-service -am package -DskipTests

FROM eclipse-temurin:25-jre
RUN useradd --system --uid 10001 --no-create-home app
WORKDIR /app
COPY --from=build /workspace/catalog-service/target/catalog-service.jar /app/app.jar
USER 10001
EXPOSE 8080
ENTRYPOINT ["java","-jar","/app/app.jar"]

package com.hakalab.karate.knowledge

object KarateDocsData {
    data class Doc(val title: String, val content: String)

    val DOCS = listOf(
        Doc("Feature y Scenario básicos", "Feature: Nombre\n  Background:\n    * url 'https://api.example.com'\n  Scenario: GET simple\n    Given path '/users/1'\n    When method get\n    Then status 200\n    And match response.name == 'John'\n\nKarate usa archivos .feature (Gherkin). Cada Scenario es independiente. Background se ejecuta antes de cada Scenario."),
        Doc("Métodos HTTP y request body", "# POST con JSON\nGiven path '/users'\nAnd request { name: 'Jane', email: 'jane@test.com' }\nWhen method post\nThen status 201\nAnd match response.id == '#number'\n\nSoporta: get, post, put, delete, patch, options, head."),
        Doc("Match y validaciones", "And match response == { id: 1, name: 'John' }\nAnd match response contains { name: 'John' }\nAnd match response.id == '#number'\nAnd match response.name == '#string'\nAnd match response.email == '#regex [\\\\w]+@[\\\\w]+\\\\.\\\\w+'\nAnd match each response.users contains { active: true }\n\nMarcadores: #string, #number, #boolean, #array, #object, #null, #notnull, #present, #notpresent, #uuid, #regex, #ignore, ## (opcional)."),
        Doc("Variables y expresiones", "* def userId = 123\n* def payload = { name: '#(userName)', id: '#(userId)' }\n* def data = read('classpath:data/user.json')\n* def uuid = java.util.UUID.randomUUID().toString()\n\nVariables con 'def' son locales al Scenario. Se insertan con #(variable)."),
        Doc("Headers y autenticación", "Given header Authorization = 'Bearer ' + token\nAnd header Content-Type = 'application/json'\n\nkarate-config.js para headers globales. OAuth con call read('auth/get-token.feature')."),
        Doc("Query params y form data", "And param q = 'karate'\nAnd param page = 1\nAnd form field username = 'admin'\nAnd multipart file myFile = { read: 'classpath:files/test.pdf', filename: 'test.pdf' }"),
        Doc("Scenario Outline y data-driven", "Scenario Outline: Validar usuarios\n  Given path '/users/<id>'\n  When method get\n  Then status 200\n  And match response.name == '<name>'\n  Examples:\n    | id | name |\n    | 1  | John |\n    | 2  | Jane |\n\nSoporta CSV, JSON y arrays dinámicos."),
        Doc("call y callonce", "* def result = call read('classpath:features/create-user.feature')\n* def setup = callonce read('classpath:features/setup.feature')\n\ncall ejecuta cada vez, callonce se cachea."),
        Doc("karate-config.js y ambientes", "function fn() {\n  var env = karate.env;\n  var config = { baseUrl: 'https://dev-api.example.com' };\n  if (env === 'qa') config.baseUrl = 'https://qa-api.example.com';\n  karate.configure('retry', { count: 3, interval: 2000 });\n  return config;\n}"),
        Doc("Retry y polling", "Given path '/orders/123'\nAnd retry until response.status == 'completed'\nWhen method get\n\nretry until reintenta hasta que la expresión sea true."),
        Doc("JSON Schema validation", "* def schema = { id: '#number', name: '#string', email: '#string' }\nAnd match response == '#(schema)'\nAnd match each response == schema\nAnd match response contains deep { user: { name: '#string' } }"),
        Doc("Tags y ejecución selectiva", "@smoke @critical\nScenario: Login\n\nEjecutar: mvn test -Dkarate.options=\"--tags @smoke\"\n~@tag excluye. Múltiples --tags es AND. Coma es OR."),
        Doc("Mock Server (Karate Mocks)", "Feature: Mock API\n  Scenario: pathMatches('/api/users') && methodIs('get')\n    * def response = [{ id: 1, name: 'Mock User' }]\n  Scenario: pathMatches('/api/users/{id}')\n    * def response = { id: pathParams.id }\n\njava -jar karate.jar -m karate-mock.feature -p 8080"),
        Doc("Parallel execution", "var results = Runner.path(\"classpath:features\").tags(\"~@ignore\").parallel(5);\nassertEquals(0, results.getFailCount());\n\nReporte HTML automático en target/karate-reports/"),
        Doc("GraphQL", "Given path '/graphql'\nAnd request { query: '{ users { id name } }' }\nWhen method post\nThen status 200\nAnd match response.data.users[0].name == '#string'"),
        Doc("Karate 2026 novedades", "* def filtered = karate.filter(response.items, function(x){ return x.active })\n* def mapped = karate.map(response.items, function(x){ return x.name })\nNative gRPC: Given url 'grpc://localhost:50051'\nStandalone: java -jar karate.jar path/to/test.feature"),
        Doc("Conditional logic y JavaScript", "* def status = response.active ? 'active' : 'inactive'\n* if (response.status == 'skip') karate.abort()\n\nJavaScript se integra nativamente. karate.abort() detiene el scenario."),
        Doc("XML y SOAP", "Given path '/soap'\nAnd request read('classpath:soap/request.xml')\nAnd header Content-Type = 'text/xml'\nWhen method post\nAnd match /Envelope/Body/GetUserResponse/Name == 'John'")
    )
}

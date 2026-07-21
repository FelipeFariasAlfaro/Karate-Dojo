/**
 * Karate Framework 2026 knowledge base — embedded documentation chunks.
 * This file contains the core reference material the RAG agent uses.
 */

export const KARATE_DOCS: { title: string; content: string }[] = [
  {
    title: 'Feature y Scenario básicos',
    content: `Feature: Nombre del feature
  Background:
    * url 'https://api.example.com'

  Scenario: GET simple
    Given path '/users/1'
    When method get
    Then status 200
    And match response.name == 'John'

Karate usa archivos .feature (Gherkin). Cada Scenario es independiente. Background se ejecuta antes de cada Scenario. 'url' define la base URL. 'path' agrega al path. 'method' ejecuta la petición. 'status' valida el código HTTP. 'match' valida el response body.`
  },
  {
    title: 'Métodos HTTP y request body',
    content: `# POST con JSON
Given path '/users'
And request { name: 'Jane', email: 'jane@test.com' }
When method post
Then status 201
And match response.id == '#number'

# PUT
Given path '/users/1'
And request { name: 'Updated' }
When method put
Then status 200

# DELETE
Given path '/users/1'
When method delete
Then status 204

# PATCH
Given path '/users/1'
And request { name: 'Patched' }
When method patch
Then status 200

El body se define con 'request'. Karate soporta JSON nativo (sin comillas en keys). Todos los métodos HTTP: get, post, put, delete, patch, options, head.`
  },
  {
    title: 'Match y validaciones',
    content: `# Match exacto
And match response == { id: 1, name: 'John' }

# Match parcial (contains)
And match response contains { name: 'John' }

# Match con marcadores
And match response.id == '#number'
And match response.name == '#string'
And match response.email == '#regex [\\w]+@[\\w]+\\.\\w+'
And match response.tags == '#array'
And match response.address == '#object'
And match response.middle_name == '##string'  # opcional (puede ser null)
And match response == '#null'
And match response != '#null'
And match response.items == '#[3]'  # array de exactamente 3 elementos
And match response.items == '#[]'   # array vacío

# Match each (validar cada elemento de un array)
And match each response.users contains { active: true }
And match each response.ids == '#number'

# contains any / contains only
And match response.roles contains 'admin'
And match response.tags contains any ['a', 'b']
And match response.status contains only ['active', 'pending']

Marcadores: #string, #number, #boolean, #array, #object, #null, #notnull, #present, #notpresent, #uuid, #regex, #ignore, ## (opcional).`
  },
  {
    title: 'Variables y expresiones',
    content: `# Definir variables
* def userId = 123
* def userName = 'John'
* def payload = { name: '#(userName)', id: '#(userId)' }

# Leer archivos externos
* def data = read('classpath:data/user.json')
* def schema = read('classpath:schemas/user-schema.json')

# Expresiones embebidas en JSON
Given request { name: '#(userName)', timestamp: '#(java.lang.System.currentTimeMillis())' }

# Karate expressions
* def result = karate.get('response.items[0].id')
* def count = karate.sizeOf(response.items)
* def env = karate.env
* def lower = karate.lowerCase(name)
* def uuid = java.util.UUID.randomUUID().toString()

Variables definidas con 'def' son locales al Scenario. Se insertan con #(variable) dentro de JSON o strings.`
  },
  {
    title: 'Headers y autenticación',
    content: `# Headers individuales
Given header Authorization = 'Bearer ' + token
And header Content-Type = 'application/json'
And header Accept = 'application/json'

# Headers como objeto
* def headers = { Authorization: '#("Bearer " + token)', X-Request-Id: '#(uuid)' }
Given headers headers

# Configurar headers globales en karate-config.js
function fn() {
  var config = {};
  config.baseUrl = 'https://api.example.com';
  config.headers = { Authorization: 'Bearer ' + karate.properties['auth.token'] };
  return config;
}

# OAuth / token dinámico
* def authResponse = call read('classpath:auth/get-token.feature')
* def token = authResponse.response.access_token
* header Authorization = 'Bearer ' + token

karate-config.js se ejecuta antes de cada feature. Las variables definidas ahí son globales.`
  },
  {
    title: 'Query params y form data',
    content: `# Query parameters
Given path '/search'
And param q = 'karate'
And param page = 1
And param limit = 10
When method get
# Genera: /search?q=karate&page=1&limit=10

# Múltiples params como objeto
Given params { q: 'karate', page: 1, limit: 10 }

# Form URL encoded
Given path '/login'
And form field username = 'admin'
And form field password = 'secret'
When method post

# Multipart / file upload
Given path '/upload'
And multipart file myFile = { read: 'classpath:files/test.pdf', filename: 'test.pdf', contentType: 'application/pdf' }
When method post
Then status 200`
  },
  {
    title: 'Scenario Outline y data-driven testing',
    content: `Scenario Outline: Validar múltiples usuarios
  Given path '/users/<id>'
  When method get
  Then status 200
  And match response.name == '<name>'

  Examples:
    | id | name    |
    | 1  | John    |
    | 2  | Jane    |
    | 3  | Bob     |

# Data-driven con archivo CSV/JSON
Scenario Outline: Desde archivo
  Given path '/users/<id>'
  When method get
  Then status <status>

  Examples:
    | read('classpath:data/test-data.csv') |

# Dynamic Scenario Outline (Karate 2026)
* def testData = [{ id: 1, name: 'A' }, { id: 2, name: 'B' }]
Scenario Outline: Dynamic
  Given path '/users/<id>'
  When method get
  Then match response.name == '<name>'

  Examples:
    | testData |

Scenario Outline repite el escenario para cada fila de Examples. Soporta CSV, JSON y arrays dinámicos.`
  },
  {
    title: 'Llamadas a otros features (call / callonce)',
    content: `# call ejecuta otro feature y retorna su resultado
* def result = call read('classpath:features/create-user.feature')
* def userId = result.response.id

# callonce ejecuta solo una vez (útil en Background)
Background:
  * def setup = callonce read('classpath:features/setup.feature')
  * def token = setup.token

# Pasar argumentos
* def result = call read('classpath:features/create-user.feature') { name: 'Test', email: 'test@x.com' }

# Acceder a los argumentos en el feature llamado
# En create-user.feature:
Given path '/users'
And request { name: '#(name)', email: '#(email)' }
When method post

# call vs callonce: call ejecuta cada vez, callonce se cachea por feature.`
  },
  {
    title: 'karate-config.js y ambientes',
    content: `// karate-config.js - configuración global
function fn() {
  var env = karate.env; // 'dev', 'qa', 'prod'
  var config = {
    baseUrl: 'https://dev-api.example.com',
    timeout: 30000
  };

  if (env === 'qa') {
    config.baseUrl = 'https://qa-api.example.com';
  } else if (env === 'prod') {
    config.baseUrl = 'https://api.example.com';
    config.timeout = 60000;
  }

  // Headers globales
  config.headers = { 'X-App-Version': '2.0' };

  // Retry config
  karate.configure('retry', { count: 3, interval: 2000 });
  karate.configure('connectTimeout', config.timeout);
  karate.configure('readTimeout', config.timeout);

  return config;
}

Se ejecuta con: mvn test -Dkarate.env=qa
O en la línea de comando: java -jar karate.jar -e qa path/to/tests`
  },
  {
    title: 'Retry y polling',
    content: `# Retry hasta que la condición se cumpla
Given path '/orders/123'
And retry until response.status == 'completed'
When method get

# Retry con configuración
Given path '/jobs/456'
And retry until response.done == true
And configure retry = { count: 10, interval: 3000 }
When method get
Then status 200

# Polling manual con karate.repeat
* def result = karate.repeat(10, function(i){ karate.log('attempt', i); var res = karate.call('check-status.feature'); return res.done })

retry until es la forma idiomática de polling en Karate. Reintenta hasta que la expresión sea true o se agoten los intentos.`
  },
  {
    title: 'JSON Schema validation',
    content: `# Validar con schema completo
* def userSchema = { id: '#number', name: '#string', email: '#string', roles: '#array' }
And match response == '#(userSchema)'

# Schema para arrays
And match response == '#[] userSchema'
And match each response == userSchema

# Schema desde archivo externo
* def schema = read('classpath:schemas/order-response.json')
And match response == schema

# Validación profunda con contains
And match response contains deep { user: { name: '#string' } }

# Ignorar campos
And match response == { id: '#ignore', name: 'John', createdAt: '#ignore' }

contains deep valida recursivamente objetos anidados. #ignore salta un campo sin validarlo.`
  },
  {
    title: 'Manejo de errores y status codes',
    content: `# Validar error responses
Scenario: 404 Not Found
  Given path '/users/99999'
  When method get
  Then status 404
  And match response.error == 'User not found'

Scenario: 400 Bad Request
  Given path '/users'
  And request { name: '' }
  When method post
  Then status 400
  And match response.errors contains { field: 'name', message: '#string' }

Scenario: 401 Unauthorized
  Given path '/admin/users'
  When method get
  Then status 401

Scenario: 500 Internal Server Error
  Given path '/crash'
  When method get
  Then status 500
  And match response contains { error: '#string' }

# Validar response time
And assert responseTime < 3000

# Validar response headers
And match responseHeaders['Content-Type'][0] contains 'application/json'`
  },
  {
    title: 'Tags y ejecución selectiva',
    content: `@smoke
Feature: Smoke tests

  @critical @auth
  Scenario: Login válido
    ...

  @regression
  Scenario: CRUD completo
    ...

# Ejecutar por tag
# mvn test -Dkarate.options="--tags @smoke"
# mvn test -Dkarate.options="--tags ~@slow"  (excluir)
# mvn test -Dkarate.options="--tags @smoke,@critical"  (OR)
# mvn test -Dkarate.options="--tags @smoke --tags @auth"  (AND)

# Standalone
# java -jar karate.jar --tags @smoke path/to/tests

Tags permiten organizar y filtrar la ejecución. ~@tag excluye. Múltiples --tags es AND. Coma es OR.`
  },
  {
    title: 'Mock Server (Karate Mocks)',
    content: `# karate-mock.feature - define mocks
Feature: Mock API

  Background:
    * configure cors = true

  Scenario: pathMatches('/api/users') && methodIs('get')
    * def response = [{ id: 1, name: 'Mock User' }]

  Scenario: pathMatches('/api/users') && methodIs('post')
    * def response = { id: 99, name: request.name }
    * def responseStatus = 201

  Scenario: pathMatches('/api/users/{id}')
    * def user = { id: pathParams.id, name: 'User ' + pathParams.id }
    * def response = user

# Iniciar mock server
# java -jar karate.jar -m karate-mock.feature -p 8080

# Desde código Java/test runner:
MockServer server = MockServer.feature("classpath:mocks/mock.feature").http(8080).build();

# Funciones disponibles en mocks:
# pathMatches('/path/{param}'), methodIs('get'), typeContains('json'),
# headerContains('Authorization', 'Bearer'), paramExists('q'),
# request (body), requestHeaders, pathParams, requestParams

Karate Mock Server permite crear servidores de prueba con lógica condicional. Soporta CORS, delays, y respuestas dinámicas.`
  },
  {
    title: 'Parallel execution y reporting',
    content: `// TestRunner.java
import com.intuit.karate.Runner;
import static org.junit.jupiter.api.Assertions.assertEquals;

class TestRunner {
  @Test
  void testParallel() {
    var results = Runner.path("classpath:features")
      .tags("~@ignore")
      .parallel(5);
    assertEquals(0, results.getFailCount(), results.getErrorMessages());
  }
}

# Standalone parallel
java -jar karate.jar -T 5 path/to/features

# El reporte HTML se genera automáticamente en:
# target/karate-reports/karate-summary.html

# Configurar reporte
karate.configure('report', { showLog: true, showAllSteps: false });

Parallel execution divide los features entre threads. El reporte HTML incluye timeline, logs y detalles de cada step.`
  },
  {
    title: 'GraphQL testing',
    content: `# GraphQL query
Given path '/graphql'
And request { query: '{ users { id name email } }' }
When method post
Then status 200
And match response.data.users[0].name == '#string'

# GraphQL con variables
* def query = read('classpath:graphql/create-user.graphql')
* def variables = { name: 'Test', email: 'test@x.com' }
Given path '/graphql'
And request { query: '#(query)', variables: '#(variables)' }
When method post
Then status 200
And match response.data.createUser.id == '#number'

# Archivo .graphql
# query CreateUser($name: String!, $email: String!) {
#   createUser(name: $name, email: $email) { id name }
# }

GraphQL se testea como cualquier POST. Karate lee archivos .graphql con read().`
  },
  {
    title: 'WebSocket y async',
    content: `# WebSocket
* def socket = karate.webSocket('ws://localhost:8080/ws')
* socket.send('hello')
* def response = socket.listen(5000)
* match response == { type: 'greeting', message: '#string' }
* socket.close()

# Async / listen con timeout
* def handler = function(msg){ return msg.type == 'done' }
* def result = socket.listen(10000, handler)

# Server-sent events (SSE)
Given path '/events'
And header Accept = 'text/event-stream'
When method get
Then status 200

# karate.signal / karate.listen para async patterns
* def result = karate.listen(5000)  # espera signal

WebSocket support nativo en Karate. listen() espera un mensaje o timeout.`
  },
  {
    title: 'Performance testing (Gatling)',
    content: `# karate-gatling integration
import com.intuit.karate.gatling.PreDef._

class ApiSimulation extends Simulation {
  val protocol = karateProtocol(
    "/api/users/{id}" -> Nil
  )

  val create = scenario("create").exec(karateFeature("classpath:features/create-user.feature"))
  val read = scenario("read").exec(karateFeature("classpath:features/get-user.feature"))

  setUp(
    create.inject(rampUsers(10).during(5.seconds)),
    read.inject(constantUsersPerSec(20).during(30.seconds))
  ).protocols(protocol)
}

# Ejecutar: mvn gatling:test
# Reporte en: target/gatling/

Karate se integra con Gatling para pruebas de carga reutilizando los mismos features funcionales.`
  },
  {
    title: 'Karate 2026 - novedades',
    content: `# Karate 1.5+ / 2026 features:

# 1. Improved JSON manipulation
* def filtered = karate.filter(response.items, function(x){ return x.active })
* def mapped = karate.map(response.items, function(x){ return x.name })
* def sorted = karate.sort(response.items, function(a, b){ return a.id - b.id })

# 2. Better error messages and debugging
* configure logPrettyResponse = true
* karate.log('Debug:', variable)
* configure printEnabled = true

# 3. Enhanced match syntax
And match response == '#object'
And match response.items == '#[_ > 0]'  # array con al menos 1 elemento
And match response.items == '#[_ < 100]'

# 4. Native gRPC support
Given url 'grpc://localhost:50051'
And request read('request.proto.json')
When method grpc
Then status 0

# 5. Simplified standalone execution
# java -jar karate.jar path/to/test.feature
# java -jar karate.jar -T 5 -t @smoke src/test/

# 6. Enhanced VS Code support
# Extension: Karate Labs official extension for .feature files
# Run individual scenarios, debug, step through

karate.filter, karate.map, karate.sort son funciones de utilidad modernas. gRPC nativo. Standalone mejorado.`
  },
  {
    title: 'Conditional logic y JavaScript',
    content: `# if/else inline
* def status = response.active ? 'active' : 'inactive'

# JavaScript multi-line
* def result = 
  """
  function() {
    var items = karate.get('response.items');
    var filtered = [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].price > 100) {
        filtered.push(items[i]);
      }
    }
    return filtered;
  }
  """
* def expensive = call result

# karate.set para modificar variables
* karate.set('myVar', 'value')

# Abort condicional
* if (response.status == 'skip') karate.abort()

# eval
* eval if (condition) karate.set('x', 1)

JavaScript se integra nativamente. call ejecuta funciones. karate.abort() detiene el scenario.`
  },
  {
    title: 'XML y SOAP testing',
    content: `# Request XML
Given path '/soap'
And request 
  """
  <Envelope xmlns="http://schemas.xmlsoap.org/soap/envelope/">
    <Body>
      <GetUser>
        <UserId>123</UserId>
      </GetUser>
    </Body>
  </Envelope>
  """
And header Content-Type = 'text/xml'
When method post
Then status 200
And match /Envelope/Body/GetUserResponse/Name == 'John'

# XML match con XPath
And match response /users/user[1]/name == 'John'
And match response //email == 'john@test.com'

# XML desde archivo
* def body = read('classpath:soap/request.xml')

Karate soporta XML nativo con XPath para validaciones. Content-Type text/xml para SOAP.`
  },
  {
    title: 'File operations y classpath',
    content: `# Leer archivos
* def data = read('classpath:data/payload.json')
* def csv = read('classpath:data/users.csv')
* def xml = read('classpath:templates/request.xml')
* def text = read('classpath:files/template.txt')
* def bytes = read('classpath:files/image.png')

# Escribir archivos
* def content = karate.pretty(response)
* karate.write(content, 'target/output.json')

# Estructura de proyecto recomendada:
# src/test/java/
#   karate-config.js
#   features/
#     users/
#       create-user.feature
#       get-user.feature
#   data/
#     test-data.json
#   schemas/
#     user-schema.json
#   mocks/
#     mock-api.feature

classpath: busca desde src/test/java (o src/test/resources). read() soporta JSON, XML, CSV, texto y binarios.`
  },
  {
    title: 'Hooks y lifecycle',
    content: `# Before/After hooks en karate-config.js
function fn() {
  var config = {};
  
  // beforeScenario hook
  karate.configure('beforeScenario', function(){
    karate.log('Starting scenario:', karate.info.scenarioName);
  });
  
  // afterScenario hook
  karate.configure('afterScenario', function(){
    karate.log('Finished:', karate.info.scenarioName);
  });

  // beforeFeature
  karate.configure('beforeFeature', function(){
    karate.log('Feature:', karate.info.featureName);
  });

  return config;
}

# Abort on failure
* configure abortedStepsShouldPass = true

# Karate info object
* def scenarioName = karate.info.scenarioName
* def featureName = karate.info.featureFileName
* def errorMessage = karate.info.errorMessage

Hooks permiten ejecutar lógica antes/después de cada scenario o feature. karate.info da metadata.`
  }
];

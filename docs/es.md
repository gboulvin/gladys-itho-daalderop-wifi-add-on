# Itho Daalderop (WiFi add-on)

Controle su ventilación Itho Daalderop en local mediante su módulo WiFi.

## Instalación

En Gladys, abra **Integraciones** y luego la tienda de integraciones externas. Busque **Itho Daalderop (WiFi add-on)** y haga clic en **Instalar**. Espere a que arranque el contenedor.

## Configuración

Abra la pestaña **Configuración** e introduzca la **dirección** (IP o nombre) del módulo WiFi en su red local. Rellene usuario y contraseña solo si ha protegido la interfaz web del módulo. Use el botón **Probar la conexión** y guarde. El intervalo de actualización es de un minuto como mínimo.

## Uso

La integración crea un dispositivo, **Itho ventilation**, con la velocidad del ventilador (0-100 %), el modo de ventilación (auto, baja, media, alta, temporizadores, ausente, cocina 30/60 min) y la temperatura y la humedad si su unidad las proporciona. Todo permanece en su red local: no hay nube. Se accede al módulo mediante su API HTTP `api.html` (`currentspeed`, `ithostatus`, `command`, `speed`). El módulo no informa del preajuste actual: el modo muestra el último enviado desde Gladys.

## Escenas y paneles

**Disparadores**: _Nivel de ventilación cambiado_ (bajo, medio o alto, con la velocidad como variable) y _Conexión cambiada_ (en línea o inaccesible). **Acciones**: _Ajustar el modo de ventilación_, _Ajustar la velocidad del ventilador_ (0-100 %) y _Leer la unidad ahora_. **Widget**: _Ventilación_ muestra la velocidad en directo, el estado de la conexión y preajustes con un toque (auto, baja, media, alta).

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-itho-daalderop-wifi-add-on/issues).

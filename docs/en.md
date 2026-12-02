# Itho Daalderop (WiFi add-on)

Control your Itho Daalderop ventilation unit locally through its WiFi add-on.

## Installation

In Gladys, open **Integrations**, then the external integrations store. Search for **Itho Daalderop (WiFi add-on)** and click **Install**. Wait for the container to start.

## Configuration

Open the **Configuration** tab and enter the **address** (IP or name) of the WiFi add-on on your home network. Fill in the username and password only if you protected the add-on web interface. Use the **Test the connection** button, then save. The refresh interval is one minute at least.

## Usage

The integration creates one device, **Itho ventilation**, with the fan speed (0-100 %), the ventilation mode (auto, low, medium, high, timers, away, cooking 30/60 min), and the temperature and humidity when your unit reports them. All communication stays on your local network: there is no cloud. The add-on is reached through its `api.html` HTTP API (`currentspeed`, `ithostatus`, `command`, `speed`). The current preset is not reported by the add-on: the mode shows the last one sent from Gladys.

## Scenes and dashboards

**Triggers**: _Ventilation level changed_ (low, medium or high, with the speed as a variable) and _Connection changed_ (online or unreachable). **Actions**: _Set the ventilation mode_, _Set the fan speed_ (0-100 %) and _Read the unit now_. **Widget**: _Ventilation_ shows the live speed, the connection state and one-tap presets (auto, low, medium, high).

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-itho-daalderop-wifi-add-on/issues).

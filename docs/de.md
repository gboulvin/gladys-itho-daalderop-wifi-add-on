# Itho Daalderop (WiFi add-on)

Steuern Sie Ihre Itho-Daalderop-Lüftung lokal über das WiFi-Add-on.

## Installation

Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen. Suchen Sie **Itho Daalderop (WiFi add-on)** und klicken Sie auf **Installieren**. Warten Sie, bis der Container gestartet ist.

## Konfiguration

Öffnen Sie den Tab **Konfiguration** und geben Sie die **Adresse** (IP oder Name) des WiFi-Moduls in Ihrem Heimnetz ein. Benutzername und Passwort nur angeben, wenn Sie die Weboberfläche des Moduls geschützt haben. Nutzen Sie die Schaltfläche **Verbindung testen** und speichern Sie. Das Aktualisierungsintervall beträgt mindestens eine Minute.

## Verwendung

Die Integration legt ein Gerät an, **Itho ventilation**, mit der Lüftergeschwindigkeit (0-100 %), dem Lüftungsmodus (Auto, Niedrig, Mittel, Hoch, Timer, Abwesend, Kochen 30/60 Min.) sowie Temperatur und Luftfeuchtigkeit, sofern Ihr Gerät sie liefert. Alles bleibt in Ihrem lokalen Netzwerk: es gibt keine Cloud. Das Modul wird über seine HTTP-API `api.html` angesprochen (`currentspeed`, `ithostatus`, `command`, `speed`). Das Modul meldet die aktuelle Voreinstellung nicht: der Modus zeigt die zuletzt von Gladys gesendete.

## Szenen und Dashboards

**Auslöser**: _Lüftungsstufe geändert_ (niedrig, mittel oder hoch, mit der Geschwindigkeit als Variable) und _Verbindung geändert_ (online oder nicht erreichbar). **Aktionen**: _Lüftungsmodus einstellen_, _Lüftergeschwindigkeit einstellen_ (0-100 %) und _Gerät jetzt auslesen_. **Widget**: _Lüftung_ zeigt die Geschwindigkeit live, den Verbindungsstatus und Voreinstellungen per Tipp (Auto, Niedrig, Mittel, Hoch).

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder öffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-itho-daalderop-wifi-add-on/issues).

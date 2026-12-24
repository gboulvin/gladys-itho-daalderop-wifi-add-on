# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

### Changed

- Declared for the Netherlands and Belgium only (`countries: ["NL", "BE"]`): the
  Gladys catalog of an instance located elsewhere no longer lists it in its
  browse views (the search still finds it). Requires Gladys 5.3.0 or later.

## [1.1.0] - 2026-12-02

### Added

- First version of the Itho Daalderop (WiFi add-on) integration: local control of the ventilation unit through the WiFi add-on HTTP API (fan speed, presets, temperature and humidity when reported).
- Scene triggers _Ventilation level changed_ and _Connection changed_, scene actions _Set the ventilation mode_, _Set the fan speed_ and _Read the unit now_, and the _Ventilation_ dashboard widget.
- Manifest texts and documentation in English, French, German and Spanish.

### Fixed

- Manifest: the address and username fields now use the `string` field type (`text` is not a valid type), which the store check rejected.

### Removed

- The demo devices, weather driver and demo scene entries of the template.

### Changed

- The SDK `@gladysassistant/integration-sdk` is at its latest version (0.16.1).

[Unreleased]: https://github.com/gboulvin/gladys-itho-daalderop-wifi-add-on/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-itho-daalderop-wifi-add-on/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-itho-daalderop-wifi-add-on/releases/tag/v1.1.0

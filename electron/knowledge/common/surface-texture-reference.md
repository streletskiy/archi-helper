---
id: "surface-texture-reference"
title: "Ссылка поверхности на текстуру из библиотеки"
summary: "Загрузка файла во встроенную библиотеку, texture.name без расширения и проверка через GetSurfaces."
kind: "skill"
activation: "auto"
enabled: true
tags: ["texture","surface","текстура","поверхность","библиотека"]
archicad: []
triggers: ["texture","текстур","CreateSurfaces","GetSurfaces","AddFilesToEmbeddedLibrary","имя файла"]
related: ["library-parts-gdl"]
absorbsFindings: ["f5ec9b0dbe52cc32164954668f6f37a2a667cf87144fe7c2c94e0b88ef1199de","fdecd56844b9e7bd140092bbefdf94db0cf98b81ab21411b416ed2cb30d8f5cb"]
---

# Ссылка поверхности на текстуру из библиотеки

Сверьте схемы `CreateSurfaces`, `GetSurfaces` и, если файл нужно добавить, `AddFilesToEmbeddedLibrary` в текущем подключении. Если текстуры нет в загруженных библиотеках, добавьте разрешённый пользователем файл. `files[].inputPath` указывает на файл, доступный процессу Archicad, а `files[].outputPath` задаёт относительный путь во встроенной библиотеке. Проверьте каждую запись `executionResults` до создания поверхности. Для первой пробы используйте свободное имя и `overwriteExisting: false`.

В `CreateSurfaces` поле `surfaceDataArray[].texture.name` принимает имя библиотечного файла без расширения. Синтетическая пара запросов для файла `synthetic-check.png`.

```json
{"files":[{"inputPath":"C:\\Synthetic\\synthetic-check.png","outputPath":"synthetic-check.png"}],"overwriteExisting":false}
```

```json
{"surfaceDataArray":[{"name":"Synthetic Surface","texture":{"name":"synthetic-check"}}],"overwriteExisting":false}
```

Проверьте `attributeIds[]` и передайте полученный `attributeId` в `GetSurfaces` с `fields: ["texture"]`. Сверьте нужную запись по GUID и прочитайте `surfaces[].texture.name`. При частичном или неизвестном исходе проверьте отдельно наличие файла в библиотеке и наличие поверхности по её имени или полученному GUID. Повторите только шаг, эффект которого отсутствует.

Контракты проверены по поставляемым схемам Tapir 1.7.2, схемам Tapir 2.0.0 и синтетическому JSON. Сравнение имени подтверждает записанную ссылку. Доступность картинки для отображения и видимый результат проверяйте отдельно в PLN. [Схема Texture](https://github.com/ENZYME-APD/tapir-archicad-automation/blob/2.0.0/docs/archicad-addon/common_schema_definitions.js#L4029), [схема AddFilesToEmbeddedLibrary](https://github.com/ENZYME-APD/tapir-archicad-automation/blob/2.0.0/docs/archicad-addon/command_definitions.js#L24581)

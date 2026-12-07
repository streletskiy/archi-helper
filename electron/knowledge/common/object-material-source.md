---
id: "object-material-source"
title: "Источник поверхностей библиотечного объекта"
summary: "Поле useObjectMaterials и переопределение surfaceId в ModifyObjects, проверка после записи."
kind: "skill"
activation: "auto"
enabled: true
tags: ["object","surface","объект","материал","поверхность"]
archicad: []
triggers: ["ModifyObjects","objectsWithDetails","useObjectMaterials","surfaceId","материал","переопредел","библиотеч"]
related: ["model-edit-verification"]
absorbsFindings: ["67a0badfe1a5151b5c6bad60892227fd1383b9ec94c3b0a3db709febb31bcbce"]
---

# Источник поверхностей библиотечного объекта

Для элемента типа `Object` сверяйте схему `ModifyObjects` текущего подключения. Поле `objectsWithDetails[].useObjectMaterials` — JSON boolean на одном уровне с `elementId`. По схеме `true` выбирает поверхности библиотечной части, а `false` позволяет использовать переопределение `surfaceId`. Для явного переопределения передайте `false` и `surfaceId` в форме объекта с `guid`. Для параметров объекта, которые хранят индексы поверхностей в GDL, действует контракт чтения и записи GDL.

Явно синтетический запрос, который выбирает поверхности библиотечной части.

```json
{"objectsWithDetails":[{"elementId":{"guid":"00000000-0000-4000-8000-000000000001"},"useObjectMaterials":true}]}
```

Перед разрешённой записью прочитайте тип элемента и текущие `detailsOfElements[].details.useObjectMaterials` и `surfaceId` через `GetDetailsOfElements`. Сохраните поля, которые меняете. Проверьте каждую запись `executionResults`, затем перечитайте те же элементы и сравните флаг с целевым значением. При явном переопределении сверяйте также GUID поверхности. При неизвестном исходе перечитайте состояние до повтора. Для разрешённого восстановления верните сохранённые значения и подтвердите их новым чтением.

Контракт `ModifyObjects` и чтения `ObjectDetails` проверен по поставляемым схемам Tapir 1.7.2, схемам Tapir 2.0.0 и синтетическому JSON. Сравнение флага проверяет настройку объекта. Видимые покрытия и работу сценариев GDL проверяйте отдельно в PLN. [Схема ModifyObjects](https://github.com/ENZYME-APD/tapir-archicad-automation/blob/2.0.0/docs/archicad-addon/command_definitions.js#L15385), [схема ObjectDetails](https://github.com/ENZYME-APD/tapir-archicad-automation/blob/2.0.0/docs/archicad-addon/common_schema_definitions.js#L10902)

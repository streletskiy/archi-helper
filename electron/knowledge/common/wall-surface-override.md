---
id: "wall-surface-override"
title: "Переопределение покрытий стены"
summary: "Как задать покрытие выбранной стороны в ModifyWalls и сверить сохранённое переопределение."
kind: "skill"
activation: "auto"
enabled: true
tags: ["стена","покрытие","поверхность","материал"]
archicad: []
triggers: ["ModifyWalls","wallsWithDetails","referenceMaterial","oppositeMaterial","sideMaterial","materialsChained","покрытие стены","покрытия стен","материал стены","поверхность стены"]
related: ["body-geometry-contract"]
absorbsFindings: ["c0acf4683496187d337e42a7510b36b15c83514507e4b32062fefd4bdadb42bd"]
---

# Переопределение покрытий стены

Сверьте `ModifyWalls` и `GetDetailsOfElements` с текущим каталогом. Перед разрешённой записью запросите `fields: ["type","details"]`, подтвердите тип `Wall` и сохраните из `detailsOfElements[].details` поля `referenceMaterial`, `oppositeMaterial`, `sideMaterial` и `materialsChained`. Уточните сторону по линии привязки стены. Если покрытия связаны, согласуйте изменение связи до правки одной стороны.

В `wallsWithDetails[]` положите нужное поле рядом с `elementId`. Для явного покрытия задайте `overridden: true` и вложенный `attributeId.guid` выбранной поверхности. Схема 3.1.0 отдельно предупреждает, что одного флага для включения недостаточно. Для возврата к наследованию используется `overridden: false`.

Синтетический запрос для стороны линии привязки.

```json
{"wallsWithDetails":[{"elementId":{"guid":"00000000-0000-4000-8000-000000000001"},"referenceMaterial":{"overridden":true,"attributeId":{"guid":"00000000-0000-4000-8000-000000000002"}}}]}
```

Проверьте каждый `executionResults[]`, перечитайте стену и сравните флаг, GUID при активном переопределении, связь и остальные стороны. При расхождении прекратите пакет. Для разрешённого восстановления верните сохранённые настройки затронутых сторон и проверьте их ещё раз. Видимую поверхность конкретной грани проверяйте отдельно по геометрии и виду.

Проверка 2026-12-24 охватывает синтетический JSON и схемы из поставляемого Tapir 1.7.2, [Tapir 2.0.0](https://github.com/ENZYME-APD/tapir-archicad-automation/tree/2.0.0/docs/archicad-addon) и [Tapir 3.1.0](https://github.com/ENZYME-APD/tapir-archicad-automation/tree/3.1.0/docs/archicad-addon). Изменения в PLN не проверялись.

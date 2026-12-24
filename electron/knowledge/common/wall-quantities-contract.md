---
id: "wall-quantities-contract"
title: "Площади сторон и объёмы стен"
summary: "Выбор показателей WallQuantities, отдельный учёт слоёв и границы применения minOpeningSize."
kind: "skill"
activation: "auto"
enabled: true
tags: ["стена","площади","объёмы","ведомость"]
archicad: []
triggers: ["GetQuantitiesOfElements","quantitiesOfElements","referenceSideSurface","minOpeningSize","volumeConditional","площадь стен","объём стен","вычет","проёмов"]
related: []
---

# Площади сторон и объёмы стен

До расчёта определите сторону стены и нужный показатель. Проверьте поддержку `GetQuantitiesOfElements` для `Wall` в текущей схеме. Передайте `elements`, проверьте полноту `quantitiesOfElements` и исключите из подтверждённых итогов записи с `error`. Для каждой успешной записи сверяйте `type`.

| Что считать | Поля внутри `quantities` |
| --- | --- |
| Чистая площадь стороны линии привязки и противоположной стороны | `referenceSideSurface`, `oppositeSideSurface` |
| Площадь брутто тех же сторон | `grossReferenceSideSurface`, `grossOppositeSideSurface` |
| Условная площадь сторон | `referenceSideSurfaceConditional`, `oppositeSideSurfaceConditional` |
| Чистый, валовой и условный объём | `volume`, `grossVolume`, `volumeConditional` |

Массив `composites` находится рядом с `quantities`. Это разбивка по строительным материалам. Не прибавляйте объёмы слоёв к объёму стены и не вычитайте площади окон и дверей повторно из чистой площади.

Синтетический запрос с порогом площади проёма в м².

```json
{"elements":[{"elementId":{"guid":"00000000-0000-4000-8000-000000000001"}}],"minOpeningSize":0.25}
```

`minOpeningSize` принимает неотрицательное число. Описания версий расходятся. В 1.7.2 и 2.0.0 пример ссылается на условный объём. В 3.1.0 для этого объёма указаны правила расчёта проекта и отдельно оговорены ограничения порога для условных площадей. Проверьте нужный показатель по ведомости с теми же правилами на контрольной стене. При ошибке перечитайте стену отдельно. Результат без порога обозначайте как отдельный расчёт. Пока правила вычета не подтверждены, оставьте условный итог открытым.

Проверка 2026-12-24 охватывает синтетический JSON и схемы из поставляемого Tapir 1.7.2, [Tapir 2.0.0](https://github.com/ENZYME-APD/tapir-archicad-automation/tree/2.0.0/docs/archicad-addon) и [Tapir 3.1.0](https://github.com/ENZYME-APD/tapir-archicad-automation/tree/3.1.0/docs/archicad-addon). Изменения в PLN не проверялись.

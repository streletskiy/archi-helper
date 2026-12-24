---
id: "opening-size-contract"
title: "Размеры дверей и окон"
summary: "Контейнеры ModifyDoors и ModifyWindows, ширина и высота проёма, чтение sillHeight."
kind: "skill"
activation: "auto"
enabled: true
tags: ["дверь","окно","ширина","высота"]
archicad: []
triggers: ["ModifyDoors","ModifyWindows","windowsWithDetails","doorsWithDetails","sillHeight","ширина двери","высота окна","проём","подоконник","порог"]
related: []
absorbsFindings: ["fb1d8dda019cc665d38b2da1db944ce384f89bf84bcc826da6f9f1684ac1ca13"]
---

# Размеры дверей и окон

Если задача касается размера проёма, проверьте наличие команд для нужного типа в текущем каталоге. Произвольный параметр GDL с похожим названием может обозначать размер детали библиотечного объекта.

1. Через `GetDetailsOfElements` запросите `fields: ["type","details"]`. Проверьте тип `Door` или `Window`, сохраните `detailsOfElements[].details.width`, `height` и `sillHeight`. Последнее поле обозначает высоту порога двери или подоконника окна.
2. Для разрешённой записи передайте `doorsWithDetails` в `ModifyDoors` либо `windowsWithDetails` в `ModifyWindows`. Внутри записи рядом с `elementId` задайте только нужные размеры. Ширина и высота должны быть положительными числами. Ноль не служит признаком «оставить как есть».
3. Проверьте все `executionResults[]`, перечитайте размеры и отметку. По одним габаритам 3D-модели нельзя подтвердить значение поля проёма.

Синтетический запрос изменения только высоты окна.

```json
{"windowsWithDetails":[{"elementId":{"guid":"00000000-0000-4000-8000-000000000001"},"height":1.8}]}
```

При расхождении остановите пакет и проверьте сохранённые значения. Не компенсируйте расхождение автоматическим перемещением. После согласования восстановите изменённые размеры и проверьте положение повторно.

Проверка 2026-12-24 охватывает синтетический JSON и схемы из поставляемого Tapir 1.7.2, [Tapir 2.0.0](https://github.com/ENZYME-APD/tapir-archicad-automation/tree/2.0.0/docs/archicad-addon) и [Tapir 3.1.0](https://github.com/ENZYME-APD/tapir-archicad-automation/tree/3.1.0/docs/archicad-addon). Изменения в PLN не проверялись.

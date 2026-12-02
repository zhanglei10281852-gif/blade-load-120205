# 复用叶片段载荷交接

节点读数和材料曲线均为合成值，只用于表达试装架的资料格式。

## 现场资料

- inputs/site.json 是设备能力、场地图和现场登记资料，字段按所在设备的单位读。
- inputs/telemetry.json 是设备观测来件。receivedAt 是网关收件时间，device 标识发送端，type 标识消息，payload 内的 at、readingAt、observedAt、sampleAt 或区间起止是设备观测时间。时间以场景起点起算的秒表示，各资料使用同一时间轴。原样保留补报与重送。

fit 为一次构件安装，方向和夹点变动后有新 fit。strain 报告闭区间微应变和已覆盖循环数，sensor 标定区间超过上限时会带 saturated。装配图的 rated 区间是材料段可参考的载荷范围，运行可承诺值仍需结合当前安装和现场姿态。疲劳用量按每一载荷循环所落的档累计，档从低端含到高端不含，最后一档含上端。区间跨档时按可证耗用范围记录。
shedKN 为该区域能移给邻区的载荷范围，接手方必须满足它已有班次的负担和当前工况。calibrationDowntimeS 期间该处不能带载校验。动作读数带 fit，周期 T6 等是单独的班次工况。

## 本地检查

使用 Node.js 22。读取工具会显示资料段、设备和来件数，可传入另一份包含两种 JSON 的目录。

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund
node inspect-inputs.mjs
npm test
```

现有测试检查载荷读取、备用目录及坏记录提示。设备动作由本地合成数据和仿真定义。

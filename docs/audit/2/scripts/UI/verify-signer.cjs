const { open, go, ring, close } = require("./ui.cjs");
(async () => {
  const p = await open({});
  await p.setViewportSize({ width: 1360, height: 1500 });
  await go(p, "/verify/");
  await p.locator("main input").first().fill("8ef832799d18b9a132378ed4d22c962e5fee0f7c3866bc72cd2c0c3621281e96");
  await p.getByRole("button", { name: /^Verify$/ }).first().click(); await p.waitForTimeout(2000);
  console.log(await ring(p, [p.getByText(/^Its number shows who sent and signed it/).first(), p.getByText(/^Sent by$/).first()], "UI-05-verify"));
  await close();
})();

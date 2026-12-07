
const fs = require("fs");
const path = require("path");

const source = path.resolve(
  "../roamio-audit/roamio-phase1"
  );

  const target = process.cwd();

  function copyFolder(from, to) {
    if (!fs.existsSync(from)) {
        throw new Error("Source missing: " + from);
          }

            fs.mkdirSync(to, { recursive: true });

              for (const item of fs.readdirSync(from, {
                  withFileTypes: true
                    })) {
                        const src = path.join(from, item.name);
                            const dest = path.join(to, item.name);

                                if (item.isDirectory()) {
                                      copyFolder(src, dest);
                                          } else {
                                                fs.copyFileSync(src, dest);
                                                    }
                                                      }
                                                      }

                                                      copyFolder(
                                                        path.join(source, "src"),
                                                          path.join(target, "src")
                                                          );

                                                          copyFolder(
                                                            path.join(source, "docs"),
                                                              path.join(target, "docs")
                                                              );

                                                              fs.copyFileSync(
                                                                path.join(source, ".env.example"),
                                                                  path.join(target, ".env.example")
                                                                  );

                                                                  console.log("ROAMIO Phase 1 files merged successfully.");
                                                                  
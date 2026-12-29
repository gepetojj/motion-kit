#!/bin/zsh
# Redoes the two meshes of S3 (500–620 at 24x14, 621–660 at 48x27) from the current interface and renders the video.
set -e
cd work/marketing/motion/video
node scripts/clone-render.mjs frames clone-s3 only=ui | tail -1
cd ../study; rm -rf full/s3/ui121; mkdir -p full/s3/ui121
for i in $(seq 121 160); do cp ../video/out/clone-s3/only-ui/element-$(printf %03d $i).png full/s3/ui121/element-$(printf %03d $((i-121))).png; done
.venv/bin/python tools/meshfit.py work/reference.mp4 500 620 ../video/out/clone-s3/only-ui 24 14 full/s3/mesh_cur.json | tail -1
.venv/bin/python tools/meshfit.py work/reference.mp4 621 660 full/s3/ui121 48 27 full/s3/mesh2_cur.json | tail -1
cp full/s3/mesh_cur.json ../video/src/clone/data/s3-mesh.json; cp full/s3/mesh2_cur.json ../video/src/clone/data/s3-mesh2.json
cd ../video; node scripts/clone-render.mjs video clone-s3 | tail -1
cd ../study; .venv/bin/python tools/cmp.py ../video/out/clone-s3/render.mp4 500 full/s3/${1:-cur} | head -2

#!/bin/bash
# on a GitHub machine: draw this machine's own scenes, train, export
set -e
S=$1; MIN=$2; NH=$3; START=$4; LR=$5
sudo apt-get install -y -qq fonts-noto-cjk fonts-noto-cjk-extra fonts-dejavu-core >/dev/null 2>&1 || true; ls /usr/share/fonts/opentype/noto | head
pip install -q torch torchvision --index-url https://download.pytorch.org/whl/cpu; pip install -q opencv-python-headless pillow numpy onnx onnxruntime
export GEN_V3=1; t=$(date +%s); B=$((S*100000)); P=$(nproc); echo "cores $P"
gen(){ local prog=$1 dir=$2 kind=$3 n=$4; for i in $(seq 0 $((P-1))); do python3 $prog $dir $kind $((B+i*n/P)) $((B+(i+1)*n/P)) & done; wait; }
gen gen4.py held spine $NH; gen gen4.py held cover $NH; gen gen.py shelf spine $((NH/4)); gen gen.py shelf cover $((NH/5)); echo "drawn $(ls held/*.json | wc -l) $(ls shelf/*.json | wc -l) in $(( $(date +%s)-t )) s"
python3 train4.py --start $START --minutes $MIN --seed $S --threads $P --lr $LR --out ck_$S.pt

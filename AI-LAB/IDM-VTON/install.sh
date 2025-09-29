#!/bin/bash
pip install -r tmp.txt
pip install flatbuffers numpy packaging protobuf sympy
pip install --pre --index-url https://aiinfra.pkgs.visualstudio.com/PublicPackages/_packaging/ORT-Nightly/pypi/simple/ onnxruntime-gpu
pip3 install -U xformers --index-url https://download.pytorch.org/whl/cu128
pip uninstall -y torchvision
pip install torchvision
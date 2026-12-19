# Hotel camera studies

The three source images are fictional architectural visualisations. Each short clip is an image-based depth projection: the virtual camera translates and turns, while masonry, furniture and the distant walls move at different rates. It is not filmed footage, nor is it a digitally enlarged still.

To regenerate from this directory, install Python packages `onnxruntime`, `numpy` and `opencv-python-headless` and have FFmpeg on PATH. Use the public Depth Anything V2 Small [ONNX conversion](https://huggingface.co/onnx-community/depth-anything-v2-small/blob/main/onnx/model.onnx) (sha256 `afb6a5c28f3b6bf1618c6e43f02073ef9dfdc70e937502d51603e57b0a1df10c`) as `depth-anything.onnx`, run `python depth.py` and `python render.py`, and copy the three MP4s to the site root. The model weights are not part of this repository. No frame is used to infer real dimensions.

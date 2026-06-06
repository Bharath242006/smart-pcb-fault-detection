# Sample PCB Dataset

Place sample PCB images here for testing and demonstrations.

## Supported formats
- JPEG (.jpg, .jpeg)
- PNG (.png)
- WebP (.webp)

## Usage
1. Copy any PCB board photo into this folder
2. In the app, go to **Inspect PCB** → upload the image
3. Click **Run Detection** to trigger the multi-agent workflow

## Demo without custom images
The system uses **mock detection** when no YOLO weights are present (`USE_MOCK_DETECTION=true`).
Mock mode generates realistic bounding boxes for all 10 defect classes.

## Training custom YOLOv8 model (optional)
1. Label PCB defects in YOLO format
2. Train: `yolo train model=yolov8n.pt data=pcb_dataset.yaml`
3. Place weights at `backend/models/pcb_yolov8.pt`
4. Set `USE_MOCK_DETECTION=false` in `.env`

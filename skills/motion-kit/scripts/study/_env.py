# Shared settings for the study tools. Set once per study:
#   export MOTION_REF=/path/to/reference.mp4      the reference video (required by tools that read it)
#   export MOTION_FONTS=/path/to/fonts/           folder of candidate .woff2 fonts for text fitting (study-only fonts may live
#                                                 here; they never ship in a film)
#   export WDIR=/path/to/world-images             world images (frames unwarped by the camera) for wtextfit/typesched
import os, sys
def ref():
    p = os.environ.get('MOTION_REF')
    if not p or not os.path.exists(p):
        sys.exit('Set MOTION_REF to the reference video (export MOTION_REF=/path/to/reference.mp4).')
    return p
def fonts():
    p = os.environ.get('MOTION_FONTS')
    if not p:
        sys.exit('Set MOTION_FONTS to a folder of candidate .woff2 fonts.')
    return p.rstrip('/') + '/'

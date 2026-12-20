# checkpoint → ONNX with the app's tensor names and dynamic size, then dynamic int8 weights (like the model it replaces)
import torch,sys,onnx
from model import RWSeg,Export
ck=torch.load(sys.argv[1],map_location='cpu');out=sys.argv[2]
net=RWSeg(width=ck.get('width','large'),pretrained=False);net.load_state_dict(ck['net']);net.eval()
e=Export(net).eval();x=torch.zeros(1,3,640,320)
fp=out.replace('.onnx','.fp32.onnx')
torch.onnx.export(e,x,fp,input_names=['images'],output_names=['output0','output1'],opset_version=17,dynamo=False,
  dynamic_axes={'images':{0:'batch',2:'height',3:'width'},'output0':{0:'batch',2:'anchors'},'output1':{0:'batch',2:'mask_height',3:'mask_width'}})
m=onnx.load(fp)
for k,v in {'author':'Readwood','description':'RW-Seg book face net (spine, cover): MobileNetV3 + PAN + prototype masks, trained on synthetic scenes',
  'license':'Readwood (own code and weights); backbone from torchvision MobileNetV3, BSD-3-Clause','names':"{0: 'spine', 1: 'cover'}",'task':'segment','stride':'32'}.items():
    p=m.metadata_props.add();p.key=k;p.value=v
onnx.save(m,fp)
if len(sys.argv)<4 or sys.argv[3]!='fp32':
    from onnxruntime.quantization import quantize_dynamic,QuantType
    quantize_dynamic(fp,out,weight_type=QuantType.QUInt8)
    m=onnx.load(out);del m.metadata_props[:]
    for p in onnx.load(fp).metadata_props:q=m.metadata_props.add();q.key=p.key;q.value=p.value
    onnx.save(m,out)
else:
    import shutil;shutil.copy(fp,out)
print('ok',out)

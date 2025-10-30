from web3 import Web3
import json

# RPC节点配置
RPC_URL = 'https://eth-sepolia.g.alchemy.com/v2/PXbekb6FJUvh7EmWwdefN'
w3 = Web3(Web3.HTTPProvider(RPC_URL))

# 检查连接状态
if w3.is_connected():
    print("已成功连接到以太坊网络")
    print(f"当前区块高度: {w3.eth.block_number}")
else:
    print("连接失败")
    exit(1)

# Uniswap V3 Pool合约地址
contract_address = "0xf401B21a9193f9F5A1f008d3B2206abe3f7120CA"

# 方法1: 直接通过合约函数调用slot0（推荐方式）
def get_slot0_using_contract():
    print("\n=== 通过合约函数调用slot0 ===")
    
    # 简化的Pool合约ABI，只包含slot0函数
    pool_abi = [
        {
            "inputs": [],
            "name": "slot0",
            "outputs": [
                {"name": "sqrtPriceX96", "type": "uint160"},
                {"name": "tick", "type": "int24"},
                {"name": "observationIndex", "type": "uint16"},
                {"name": "observationCardinality", "type": "uint16"},
                {"name": "observationCardinalityNext", "type": "uint16"},
                {"name": "feeProtocol", "type": "uint8"},
                {"name": "unlocked", "type": "bool"}
            ],
            "stateMutability": "view",
            "type": "function"
        }
    ]
    
    try:
        # 创建合约实例
        pool_contract = w3.eth.contract(address=contract_address, abi=pool_abi)
        
        # 调用slot0函数
        slot0 = pool_contract.functions.slot0().call()
        
        print(f"sqrtPriceX96: {slot0[0]}")
        print(f"sqrtPriceX96 (十六进制): {w3.to_hex(slot0[0])}")
        print(f"tick: {slot0[1]}")
        print(f"observationIndex: {slot0[2]}")
        print(f"observationCardinality: {slot0[3]}")
        print(f"observationCardinalityNext: {slot0[4]}")
        print(f"feeProtocol: {slot0[5]}")
        print(f"unlocked: {slot0[6]}")
        
        # 转换sqrtPriceX96为可读价格
        sqrt_price = slot0[0] / (2 ** 96)
        price = sqrt_price ** 2
        print(f"估算价格 (token1/token0): {price}")
        
        return {
            "type": "contract_call",
            "data": slot0,
            "price": price
        }
        
    except Exception as e:
        print(f"通过合约调用失败: {e}")
        return None

# 方法2: 通过存储槽直接读取（低级方法）
def get_slot0_using_storage():
    print("\n=== 通过存储槽0直接读取原始数据 ===")
    
    try:
        # 直接读取存储槽0
        slot0_bytes = w3.eth.get_storage_at(contract_address, 0)
        print(f"原始存储数据 (十六进制): {w3.to_hex(slot0_bytes)}")
        
        # 解析前32字节数据（只包含部分信息）
        if len(slot0_bytes) >= 32:
            sqrt_price_bytes = slot0_bytes[:32]
            sqrt_price = int.from_bytes(sqrt_price_bytes, byteorder='big')
            print(f"从存储解析的sqrtPriceX96: {sqrt_price}")
            print(f"十六进制表示: {w3.to_hex(sqrt_price_bytes)}")
        
        return {
            "type": "storage_read",
            "raw_data": w3.to_hex(slot0_bytes)
        }
        
    except Exception as e:
        print(f"读取存储槽失败: {e}")
        return None

# 主函数
if __name__ == "__main__":
    print(f"目标合约地址: {contract_address}")
    
    # 执行两种方法
    contract_result = get_slot0_using_contract()
    storage_result = get_slot0_using_storage()
    
    # 保存结果到JSON文件
    results = {
        "contract_address": contract_address,
        "timestamp": Web3.to_hex(int(w3.eth.get_block('latest')['timestamp'])),
        "contract_call_result": contract_result,
        "storage_read_result": storage_result
    }
    
    with open('slot0_results.json', 'w') as f:
        json.dump(results, f, indent=2, default=str)
    
    print("\n结果已保存到 slot0_results.json 文件")